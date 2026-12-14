// @spells/db — Schema Drizzle ORM (PostgreSQL + pgvector)
// Todas as tabelas principais do Spells.

import {
  pgTable,
  uuid,
  text,
  varchar,
  timestamp,
  boolean,
  integer,
  jsonb,
  pgEnum,
  index,
  unique,
} from "drizzle-orm/pg-core";
import { vector } from "drizzle-orm/pg-core";

// ---------------------------------------------------------------------------
// Enums
// ---------------------------------------------------------------------------
export const contentKindEnum = pgEnum("content_kind", ["BLOG_ARTICLE", "SOCIAL_POST"]);
export const contentStatusEnum = pgEnum("content_status", ["DRAFT", "PUBLISHED", "ARCHIVED", "MODERATED"]);
export const contentVisibilityEnum = pgEnum("content_visibility", ["PUBLIC", "CIRCLE", "PRIVATE"]);
export const mediaVisibilityEnum = pgEnum("media_visibility", ["PUBLIC", "PRIVATE"]);
export const circleVisibilityEnum = pgEnum("circle_visibility", ["PUBLIC", "PRIVATE"]);
export const reactionTypeEnum = pgEnum("reaction_type", ["LIKE", "LOVE", "LAUGH", "WOW", "SAD", "ANGRY"]);
export const reportStatusEnum = pgEnum("report_status", ["PENDING", "REVIEWED", "RESOLVED", "DISMISSED"]);
export const subscriptionPlanEnum = pgEnum("subscription_plan", ["FREE", "PREMIUM"]);
export const transactionStatusEnum = pgEnum("transaction_status", ["PENDING", "COMPLETED", "FAILED", "REFUNDED"]);
export const entryMoodEnum = pgEnum("entry_mood", ["POSITIVE", "NEUTRAL", "NEGATIVE"]);

// ---------------------------------------------------------------------------
// users (Better Auth + campos de pseudonimato/privacidade/LGPD)
// ---------------------------------------------------------------------------
export const users = pgTable(
  "users",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    email: varchar("email", { length: 255 }).unique().notNull(),
    emailVerified: boolean("email_verified").notNull().default(false),
    name: varchar("name", { length: 255 }),
    image: text("image"),
    // Pseudonimato obrigatorio por default
    pseudonym: varchar("pseudonym", { length: 60 }).unique(),
    ageVerified: boolean("age_verified").notNull().default(false),
    ageVerificationMode: varchar("age_verification_mode", { length: 20 }).default("strict"),
    birthDataConsent: boolean("birth_data_consent").notNull().default(false),
    aiConsent: boolean("ai_consent").notNull().default(false),
    bigThreeVisible: boolean("big_three_visible").notNull().default(true),
    birthDataVisible: boolean("birth_data_visible").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    pseudonymIdx: unique("users_pseudonym_idx").on(t.pseudonym),
  })
);

// ---------------------------------------------------------------------------
// sessions, accounts, verifications (Better Auth compatíveis)
// ---------------------------------------------------------------------------
export const sessions = pgTable("sessions", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  token: text("token").notNull().unique(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const accounts = pgTable("accounts", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const verifications = pgTable("verifications", {
  id: uuid("id").primaryKey().defaultRandom(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

// ---------------------------------------------------------------------------
// birth_profiles (dados de nascimento isolados)
// ---------------------------------------------------------------------------
export const birthProfiles = pgTable(
  "birth_profiles",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }).unique(),
    fullName: text("full_name").notNull(),
    dateOfBirth: timestamp("date_of_birth", { withTimezone: true }).notNull(),
    timeOfBirth: varchar("time_of_birth", { length: 8 }),
    city: text("city").notNull(),
    country: text("country").notNull(),
    latitude: text("latitude").notNull(),
    longitude: text("longitude").notNull(),
    timezoneIana: text("timezone_iana").notNull(),
    lmtFallback: boolean("lmt_fallback").notNull().default(false),
    dstAmbiguous: boolean("dst_ambiguous").notNull().default(false),
    dstNonexistent: boolean("dst_nonexistent").notNull().default(false),
    // Posicoes pre-calculadas para sinastria rapida (JSON)
    planetPositions: jsonb("planet_positions"),
    ascendantSign: varchar("ascendant_sign", { length: 20 }),
    moonSign: varchar("moon_sign", { length: 20 }),
    sunSign: varchar("sun_sign", { length: 20 }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    userIdx: index("birth_profiles_user_idx").on(t.userId),
  })
);

// ---------------------------------------------------------------------------
// contents (blog + social unificados)
// ---------------------------------------------------------------------------
export const contents = pgTable(
  "contents",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    authorId: uuid("author_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    kind: contentKindEnum("kind").notNull(),
    title: varchar("title", { length: 300 }).notNull(),
    slug: varchar("slug", { length: 300 }).unique(),
    bodyJson: jsonb("body_json").notNull(), // ProseMirror JSON
    plainText: text("plain_text").notNull(), // para busca/tsvector e accessibility
    status: contentStatusEnum("status").notNull().default("DRAFT"),
    visibility: contentVisibilityEnum("visibility").notNull().default("PUBLIC"),
    featured: boolean("featured").notNull().default(false),
    // tsvector gerado via trigger/migracao (indexado com GIN)
    searchVector: text("search_vector"), // preenchido por trigger
    // embedding pgvector (1536 dims)
    embedding: vector("embedding", { dimensions: 1536 }),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    authorIdx: index("contents_author_idx").on(t.authorId),
    kindIdx: index("contents_kind_idx").on(t.kind),
    statusIdx: index("contents_status_idx").on(t.status),
    visibilityIdx: index("contents_visibility_idx").on(t.visibility),
    slugIdx: unique("contents_slug_idx").on(t.slug),
  })
);

// ---------------------------------------------------------------------------
// media_assets (arquivos no GitHub Storage)
// ---------------------------------------------------------------------------
export const mediaAssets = pgTable(
  "media_assets",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    ownerUserId: uuid("owner_user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    provider: varchar("provider", { length: 40 }).notNull().default("github"),
    repoPath: text("repo_path").notNull(),
    commitSha: text("commit_sha").notNull(),
    mimeType: varchar("mime_type", { length: 100 }).notNull(),
    sizeBytes: integer("size_bytes").notNull(),
    visibility: mediaVisibilityEnum("visibility").notNull().default("PRIVATE"),
    description: text("description"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    ownerIdx: index("media_assets_owner_idx").on(t.ownerUserId),
    visibilityIdx: index("media_assets_visibility_idx").on(t.visibility),
  })
);

// ---------------------------------------------------------------------------
// taxonomies + content_taxonomies
// ---------------------------------------------------------------------------
export const taxonomies = pgTable(
  "taxonomies",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: varchar("name", { length: 100 }).notNull().unique(),
    kind: varchar("kind", { length: 50 }).notNull(), // tradition, element, arcana, moon_phase, sign
    slug: varchar("slug", { length: 100 }).notNull().unique(),
  },
  (t) => ({
    kindIdx: index("taxonomies_kind_idx").on(t.kind),
  })
);

export const contentTaxonomies = pgTable(
  "content_taxonomies",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    contentId: uuid("content_id")
      .notNull()
      .references(() => contents.id, { onDelete: "cascade" }),
    taxonomyId: uuid("taxonomy_id")
      .notNull()
      .references(() => taxonomies.id, { onDelete: "cascade" }),
  },
  (t) => ({
    contentIdx: index("content_taxonomies_content_idx").on(t.contentId),
    taxonomyIdx: index("content_taxonomies_taxonomy_idx").on(t.taxonomyId),
    uniquePair: unique("content_taxonomies_unique").on(t.contentId, t.taxonomyId),
  })
);

// ---------------------------------------------------------------------------
// circles + circle_members
// ---------------------------------------------------------------------------
export const circles = pgTable(
  "circles",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: varchar("name", { length: 150 }).notNull(),
    slug: varchar("slug", { length: 150 }).notNull().unique(),
    description: text("description"),
    visibility: circleVisibilityEnum("visibility").notNull().default("PUBLIC"),
    creatorId: uuid("creator_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    creatorIdx: index("circles_creator_idx").on(t.creatorId),
  })
);

export const circleMembers = pgTable(
  "circle_members",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    circleId: uuid("circle_id")
      .notNull()
      .references(() => circles.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    role: varchar("role", { length: 40 }).notNull().default("member"),
    joinedAt: timestamp("joined_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    circleIdx: index("circle_members_circle_idx").on(t.circleId),
    userIdx: index("circle_members_user_idx").on(t.userId),
    uniquePair: unique("circle_members_unique").on(t.circleId, t.userId),
  })
);

// ---------------------------------------------------------------------------
// follows, reactions, comments
// ---------------------------------------------------------------------------
export const follows = pgTable(
  "follows",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    followerId: uuid("follower_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    followingId: uuid("following_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    followerIdx: index("follows_follower_idx").on(t.followerId),
    followingIdx: index("follows_following_idx").on(t.followingId),
    uniquePair: unique("follows_unique").on(t.followerId, t.followingId),
  })
);

export const reactions = pgTable(
  "reactions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    contentId: uuid("content_id")
      .notNull()
      .references(() => contents.id, { onDelete: "cascade" }),
    type: reactionTypeEnum("type").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    userIdx: index("reactions_user_idx").on(t.userId),
    contentIdx: index("reactions_content_idx").on(t.contentId),
    uniquePair: unique("reactions_unique").on(t.userId, t.contentId),
  })
);

export const comments = pgTable(
  "comments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    contentId: uuid("content_id")
      .notNull()
      .references(() => contents.id, { onDelete: "cascade" }),
    authorId: uuid("author_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    parentId: uuid("parent_id"),
    bodyJson: jsonb("body_json").notNull(),
    plainText: text("plain_text").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    contentIdx: index("comments_content_idx").on(t.contentId),
    authorIdx: index("comments_author_idx").on(t.authorId),
    parentIdx: index("comments_parent_idx").on(t.parentId),
  })
);

// ---------------------------------------------------------------------------
// synastry_caches
// ---------------------------------------------------------------------------
export const synastryCaches = pgTable(
  "synastry_caches",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userAId: uuid("user_a_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    userBId: uuid("user_b_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    aspectsJson: jsonb("aspects_json").notNull(),
    compatibilityScore: integer("compatibility_score"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    uniquePair: unique("synastry_caches_unique").on(t.userAId, t.userBId),
  })
);

// ---------------------------------------------------------------------------
// grimoire_entries (estritamente privado ao autor)
// ---------------------------------------------------------------------------
export const grimoireEntries = pgTable(
  "grimoire_entries",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    title: varchar("title", { length: 200 }).notNull(),
    bodyJson: jsonb("body_json").notNull(), // ProseMirror JSON
    plainText: text("plain_text").notNull(),
    audioAssetId: uuid("audio_asset_id").references(() => mediaAssets.id, {
      onDelete: "set null",
    }),
    mood: entryMoodEnum("mood"),
    lunarPhase: varchar("lunar_phase", { length: 40 }),
    moonSign: varchar("moon_sign", { length: 40 }),
    tags: jsonb("tags").default([]).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    userIdx: index("grimoire_entries_user_idx").on(t.userId),
    audioIdx: index("grimoire_entries_audio_idx").on(t.audioAssetId),
  })
);

// ---------------------------------------------------------------------------
// moderation_reports, user_blocks, moderation_logs
// ---------------------------------------------------------------------------
export const moderationReports = pgTable(
  "moderation_reports",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    reporterId: uuid("reporter_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    contentId: uuid("content_id").references(() => contents.id, { onDelete: "cascade" }),
    commentId: uuid("comment_id").references(() => comments.id, { onDelete: "cascade" }),
    userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }),
    reason: text("reason").notNull(),
    status: reportStatusEnum("status").notNull().default("PENDING"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    resolvedAt: timestamp("resolved_at", { withTimezone: true }),
  },
  (t) => ({
    statusIdx: index("moderation_reports_status_idx").on(t.status),
  })
);

export const userBlocks = pgTable(
  "user_blocks",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    blockerId: uuid("blocker_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    blockedId: uuid("blocked_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    blockerIdx: index("user_blocks_blocker_idx").on(t.blockerId),
    blockedIdx: index("user_blocks_blocked_idx").on(t.blockedId),
    uniquePair: unique("user_blocks_unique").on(t.blockerId, t.blockedId),
  })
);

export const moderationLogs = pgTable(
  "moderation_logs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    moderatorId: uuid("moderator_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    action: varchar("action", { length: 100 }).notNull(),
    targetType: varchar("target_type", { length: 50 }).notNull(),
    targetId: uuid("target_id").notNull(),
    reason: text("reason"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    moderatorIdx: index("moderation_logs_moderator_idx").on(t.moderatorId),
  })
);

// ---------------------------------------------------------------------------
// subscriptions + ledger_transactions (monetizacao)
// ---------------------------------------------------------------------------
export const subscriptions = pgTable(
  "subscriptions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }).unique(),
    plan: subscriptionPlanEnum("plan").notNull().default("FREE"),
    status: varchar("status", { length: 40 }).notNull().default("active"),
    currentPeriodStart: timestamp("current_period_start", { withTimezone: true }),
    currentPeriodEnd: timestamp("current_period_end", { withTimezone: true }),
    cancelAtPeriodEnd: boolean("cancel_at_period_end").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    userIdx: index("subscriptions_user_idx").on(t.userId),
  })
);

export const ledgerTransactions = pgTable(
  "ledger_transactions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    grossAmountCents: integer("gross_amount_cents").notNull(),
    gatewayFeeCents: integer("gateway_fee_cents").notNull().default(0),
    platformFeeCents: integer("platform_fee_cents").notNull().default(0),
    creatorNetCents: integer("creator_net_cents").notNull(),
    currency: varchar("currency", { length: 10 }).notNull().default("BRL"),
    status: transactionStatusEnum("status").notNull().default("PENDING"),
    taxMetadataJson: jsonb("tax_metadata_json"),
    idempotencyKey: varchar("idempotency_key", { length: 255 }).unique(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    userIdx: index("ledger_transactions_user_idx").on(t.userId),
    statusIdx: index("ledger_transactions_status_idx").on(t.status),
  })
);
