// Intentionally empty by default.
// Add Drizzle tables here when the site actually needs a database.
// See examples/d1/db/schema.ts for an opt-in example.
import { sqliteTable, text, integer, primaryKey } from 'drizzle-orm/sqlite-core';
export const journals = sqliteTable('journals', {
  ownerId: text('owner_id').primaryKey(),
  state: text('state').notNull(),
  revision: integer('revision').notNull().default(1),
  updatedAt: text('updated_at').notNull(),
  lastWriteId: text('last_write_id'),
});
export const mjUsers=sqliteTable('mj_users',{
 id:text('id').primaryKey(),email:text('email').notNull(),name:text('name').notNull().default(''),avatar:text('avatar'),journalOwner:text('journal_owner').notNull(),createdAt:text('created_at').notNull(),
});
export const mjSessions=sqliteTable('mj_sessions',{
 id:text('id').primaryKey(),userId:text('user_id').notNull(),expiresAt:integer('expires_at').notNull(),
});
export const mjPosts=sqliteTable('mj_posts',{
 id:text('id').primaryKey(),ownerId:text('owner_id').notNull(),body:text('body').notNull(),createdAt:integer('created_at').notNull(),
});
export const mjComments=sqliteTable('mj_comments',{
 id:text('id').primaryKey(),postId:text('post_id').notNull(),ownerId:text('owner_id').notNull(),body:text('body').notNull(),createdAt:integer('created_at').notNull(),
});
export const mjMedia=sqliteTable('mj_media',{
 id:text('id').primaryKey(),ownerId:text('owner_id').notNull(),postId:text('post_id'),mime:text('mime').notNull(),createdAt:integer('created_at').notNull(),
});
export const mjPets=sqliteTable('mj_pets',{
 ownerId:text('owner_id').primaryKey(),food:integer('food').notNull().default(60),fun:integer('fun').notNull().default(60),careDate:text('care_date').notNull(),fedDate:text('fed_date'),streak:integer('streak').notNull().default(0),daysFed:integer('days_fed').notNull().default(0),lastActionAt:integer('last_action_at').notNull().default(0),revision:integer('revision').notNull().default(0),extra:text('extra').notNull().default('{}'),
});

export const history = sqliteTable('journal_history', {
 id:text('id').primaryKey(),ownerId:text('owner_id').notNull(),revision:integer('revision').notNull(),createdAt:text('created_at').notNull(),actor:text('actor').notNull(),summary:text('summary').notNull(),details:text('details').notNull(),
});
export const trash = sqliteTable('deleted_records', {
 id:text('id').primaryKey(),ownerId:text('owner_id').notNull(),entityType:text('entity_type').notNull(),entityId:text('entity_id').notNull(),date:text('date').notNull(),record:text('record').notNull(),deletedAt:text('deleted_at').notNull(),restoredAt:text('restored_at'),
});
export const closures = sqliteTable('month_closures', {
 ownerId:text('owner_id').notNull(),month:text('month').notNull(),status:text('status').notNull(),changeId:text('change_id'),snapshot:text('snapshot').notNull(),closedAt:text('closed_at').notNull(),
},t=>[primaryKey({columns:[t.ownerId,t.month]})]);
export const gmailConnections = sqliteTable('gmail_connections', {
 ownerId:text('owner_id').primaryKey(),clientId:text('client_id').notNull(),secretBlob:text('secret_blob').notNull(),refreshBlob:text('refresh_blob'),email:text('email'),enabled:integer('enabled').notNull().default(1),version:integer('version').notNull().default(1),lastSynced:text('last_synced'),lastError:text('last_error'),
});
export const oauthStates = sqliteTable('gmail_oauth_states', {
 stateHash:text('state_hash').primaryKey(),ownerId:text('owner_id').notNull(),verifierBlob:text('verifier_blob').notNull(),expiresAt:text('expires_at').notNull(),connectionVersion:integer('connection_version').notNull(),
});

export const mjRooms=sqliteTable('mj_rooms',{ownerId:text('owner_id').primaryKey(),state:text('state').notNull(),revision:integer('revision').notNull().default(1),updatedAt:text('updated_at').notNull()});
