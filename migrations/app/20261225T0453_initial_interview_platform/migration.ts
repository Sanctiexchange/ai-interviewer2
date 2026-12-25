#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/7d71e33af447cd38139c29d79a678818c1cf36dcd2e84a280cbd8ed17d44f2ae/contract';
import endContract from '../../snapshots/7d71e33af447cd38139c29d79a678818c1cf36dcd2e84a280cbd8ed17d44f2ae/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  col,
  fn,
  lit,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<never, End> {
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createSchema({ schema: 'public' }),
      this.createTable({
        schema: 'public',
        table: 'assessments',
        columns: [
          col('created_at', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('id', 'uuid', {
            notNull: true,
            default: fn(sql`gen_random_uuid()`),
            codecRef: { codecId: 'pg/uuid@1' },
          }),
          col('interview_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('model_name', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('result', 'jsonb', { notNull: true, codecRef: { codecId: 'pg/jsonb@1' } }),
          col('rubric_version', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'deletion_requests',
        columns: [
          col('completed_at', 'timestamptz(6)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('id', 'uuid', {
            notNull: true,
            default: fn(sql`gen_random_uuid()`),
            codecRef: { codecId: 'pg/uuid@1' },
          }),
          col('interview_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('reason', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('requested_at', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('requested_by', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'interviews',
        columns: [
          col('candidate_name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('completed_at', 'timestamptz(6)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('consent_recording', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('id', 'uuid', {
            notNull: true,
            default: fn(sql`gen_random_uuid()`),
            codecRef: { codecId: 'pg/uuid@1' },
          }),
          col('organization_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('role_version_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('started_at', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('status', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'invitations',
        columns: [
          col('candidate_email', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('consumed_at', 'timestamptz(6)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('created_at', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('expires_at', 'timestamptz(6)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('id', 'uuid', {
            notNull: true,
            default: fn(sql`gen_random_uuid()`),
            codecRef: { codecId: 'pg/uuid@1' },
          }),
          col('organization_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('role_version_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('token', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'organizations',
        columns: [
          col('created_at', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('id', 'uuid', {
            notNull: true,
            default: fn(sql`gen_random_uuid()`),
            codecRef: { codecId: 'pg/uuid@1' },
          }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('retention_days', 'int4', {
            notNull: true,
            default: lit(365),
            codecRef: { codecId: 'pg/int4@1' },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'profiles',
        columns: [
          col('display_name', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('organization_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('role', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'review_history',
        columns: [
          col('assessment_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('corrections', 'jsonb', { notNull: true, codecRef: { codecId: 'pg/jsonb@1' } }),
          col('id', 'uuid', {
            notNull: true,
            default: fn(sql`gen_random_uuid()`),
            codecRef: { codecId: 'pg/uuid@1' },
          }),
          col('reviewed_at', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('reviewer_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'role_versions',
        columns: [
          col('approved', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('competencies', 'jsonb', { notNull: true, codecRef: { codecId: 'pg/jsonb@1' } }),
          col('created_at', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('description', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'uuid', {
            notNull: true,
            default: fn(sql`gen_random_uuid()`),
            codecRef: { codecId: 'pg/uuid@1' },
          }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('organization_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('version', 'int4', {
            notNull: true,
            default: lit(1),
            codecRef: { codecId: 'pg/int4@1' },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'transcript_turns',
        columns: [
          col('answer', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('created_at', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('id', 'uuid', {
            notNull: true,
            default: fn(sql`gen_random_uuid()`),
            codecRef: { codecId: 'pg/uuid@1' },
          }),
          col('interview_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('question', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('transcription_confidence', 'numeric', {
            codecRef: { codecId: 'pg/numeric-bignumber@1' },
          }),
          col('turn_number', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.addUnique({
        schema: 'public',
        table: 'invitations',
        constraint: 'invitations_token_key',
        columns: ['token'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'transcript_turns',
        constraint: 'transcript_turns_interview_id_turn_number_key',
        columns: ['interview_id', 'turn_number'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'assessments',
        foreignKey: {
          name: 'assessments_interview_id_fkey',
          columns: ['interview_id'],
          references: { schema: 'public', table: 'interviews', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'deletion_requests',
        foreignKey: {
          name: 'deletion_requests_interview_id_fkey',
          columns: ['interview_id'],
          references: { schema: 'public', table: 'interviews', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'deletion_requests',
        foreignKey: {
          name: 'deletion_requests_requested_by_fkey',
          columns: ['requested_by'],
          references: { schema: 'public', table: 'profiles', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'interviews',
        foreignKey: {
          name: 'interviews_organization_id_fkey',
          columns: ['organization_id'],
          references: { schema: 'public', table: 'organizations', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'interviews',
        foreignKey: {
          name: 'interviews_role_version_id_fkey',
          columns: ['role_version_id'],
          references: { schema: 'public', table: 'role_versions', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'invitations',
        foreignKey: {
          name: 'invitations_organization_id_fkey',
          columns: ['organization_id'],
          references: { schema: 'public', table: 'organizations', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'invitations',
        foreignKey: {
          name: 'invitations_role_version_id_fkey',
          columns: ['role_version_id'],
          references: { schema: 'public', table: 'role_versions', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'profiles',
        foreignKey: {
          name: 'profiles_organization_id_fkey',
          columns: ['organization_id'],
          references: { schema: 'public', table: 'organizations', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'review_history',
        foreignKey: {
          name: 'review_history_assessment_id_fkey',
          columns: ['assessment_id'],
          references: { schema: 'public', table: 'assessments', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'review_history',
        foreignKey: {
          name: 'review_history_reviewer_id_fkey',
          columns: ['reviewer_id'],
          references: { schema: 'public', table: 'profiles', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'role_versions',
        foreignKey: {
          name: 'role_versions_organization_id_fkey',
          columns: ['organization_id'],
          references: { schema: 'public', table: 'organizations', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'transcript_turns',
        foreignKey: {
          name: 'transcript_turns_interview_id_fkey',
          columns: ['interview_id'],
          references: { schema: 'public', table: 'interviews', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'profiles',
        foreignKey: {
          name: 'profiles_id_fkey',
          columns: ['id'],
          references: { schema: 'auth', table: 'users', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'profiles',
        constraint: 'profiles_role_check',
        expression: sql`role IN ('admin', 'reviewer', 'candidate')`,
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'interviews',
        constraint: 'interviews_status_check',
        expression: sql`status IN ('in_progress', 'completed', 'deleted')`,
      }),
      ...[
        'organizations',
        'profiles',
        'role_versions',
        'invitations',
        'interviews',
        'transcript_turns',
        'assessments',
        'review_history',
        'deletion_requests',
      ].map((table) => this.enableRowLevelSecurity({ schema: 'public', table })),
      this.createRlsPolicy({
        schema: 'public',
        table: 'role_versions',
        policy: {
          namespaceId: 'public',
          tableName: 'role_versions',
          naming: { kind: 'exact', name: 'organization member read roles' },
          operation: 'select',
          roles: ['public'],
          using: sql`organization_id = (select organization_id from profiles where id = auth.uid())`,
          permissive: true,
        },
      }),
      this.createRlsPolicy({
        schema: 'public',
        table: 'role_versions',
        policy: {
          namespaceId: 'public',
          tableName: 'role_versions',
          naming: { kind: 'exact', name: 'admin manages roles' },
          operation: 'all',
          roles: ['public'],
          using: sql`organization_id = (select organization_id from profiles where id = auth.uid()) and (select role from profiles where id = auth.uid()) = 'admin'`,
          permissive: true,
        },
      }),
      this.createRlsPolicy({
        schema: 'public',
        table: 'interviews',
        policy: {
          namespaceId: 'public',
          tableName: 'interviews',
          naming: { kind: 'exact', name: 'organization member read interviews' },
          operation: 'select',
          roles: ['public'],
          using: sql`organization_id = (select organization_id from profiles where id = auth.uid())`,
          permissive: true,
        },
      }),
      this.createRlsPolicy({
        schema: 'public',
        table: 'transcript_turns',
        policy: {
          namespaceId: 'public',
          tableName: 'transcript_turns',
          naming: { kind: 'exact', name: 'candidate or staff interview access' },
          operation: 'select',
          roles: ['public'],
          using: sql`exists (select 1 from interviews i join profiles p on p.organization_id = i.organization_id where i.id = transcript_turns.interview_id and p.id = auth.uid())`,
          permissive: true,
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
