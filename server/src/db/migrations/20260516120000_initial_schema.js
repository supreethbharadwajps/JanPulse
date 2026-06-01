exports.up = function(knex) {
  return knex.schema
    .createTable('politicians', function(table) {
      table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
      table.string('name', 200).notNullable();
      table.string('slug', 100).notNullable().unique();
      table.specificType('aliases', 'TEXT[]');
      table.string('party', 100);
      table.string('constituency', 200);
      table.string('state', 100);
      table.string('position', 200);
      table.text('photo_url');
      table.string('twitter_handle', 100);
      table.string('facebook_page', 200);
      table.string('instagram_handle', 100);
      table.string('youtube_channel_id', 100);
      table.timestamp('created_at').defaultTo(knex.fn.now());
      table.timestamp('updated_at').defaultTo(knex.fn.now());
    })
    .createTable('mentions', function(table) {
      table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
      table.uuid('politician_id').references('id').inTable('politicians');
      table.string('platform', 50).notNullable();
      table.string('external_id', 500);
      table.string('author', 200);
      table.text('content').notNullable();
      table.text('url');
      table.integer('engagement_count').defaultTo(0);
      table.string('sentiment', 20);
      table.decimal('sentiment_score', 5, 2);
      table.specificType('topics', 'TEXT[]');
      table.timestamp('published_at');
      table.timestamp('ingested_at').defaultTo(knex.fn.now());
      table.boolean('is_viral').defaultTo(false);
      table.unique(['platform', 'external_id']);
    })
    .createTable('sentiment_snapshots', function(table) {
      table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
      table.uuid('politician_id').references('id').inTable('politicians');
      table.timestamp('window_start').notNullable();
      table.timestamp('window_end').notNullable();
      table.string('window_type', 20);
      table.integer('positive_count').defaultTo(0);
      table.integer('negative_count').defaultTo(0);
      table.integer('neutral_count').defaultTo(0);
      table.decimal('overall_score', 5, 2);
      table.integer('total_mentions').defaultTo(0);
      table.timestamp('created_at').defaultTo(knex.fn.now());
    })
    .createTable('constituency_issues', function(table) {
      table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
      table.uuid('politician_id').references('id').inTable('politicians');
      table.string('issue_category', 100);
      table.string('issue_label', 300);
      table.integer('mention_count').defaultTo(0);
      table.decimal('sentiment_score', 5, 2);
      table.boolean('is_emerging').defaultTo(false);
      table.timestamp('first_seen');
      table.timestamp('last_seen');
      table.timestamp('updated_at').defaultTo(knex.fn.now());
    })
    .createTable('social_posts', function(table) {
      table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
      table.uuid('politician_id').references('id').inTable('politicians');
      table.string('platform', 50);
      table.string('external_id', 500);
      table.text('content');
      table.text('media_url');
      table.bigInteger('impressions').defaultTo(0);
      table.bigInteger('reach').defaultTo(0);
      table.integer('likes').defaultTo(0);
      table.integer('shares').defaultTo(0);
      table.integer('comments').defaultTo(0);
      table.integer('response_sentiment_positive').defaultTo(0);
      table.integer('response_sentiment_negative').defaultTo(0);
      table.integer('response_sentiment_neutral').defaultTo(0);
      table.timestamp('published_at');
      table.timestamp('fetched_at').defaultTo(knex.fn.now());
    })
    .createTable('users', function(table) {
      table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
      table.string('email', 300).notNullable().unique();
      table.string('password_hash', 300).notNullable();
      table.string('name', 200);
      table.string('role', 50).defaultTo('viewer');
      table.timestamp('created_at').defaultTo(knex.fn.now());
    })
    .createTable('user_politicians', function(table) {
      table.uuid('user_id').references('id').inTable('users');
      table.uuid('politician_id').references('id').inTable('politicians');
      table.string('role', 50).defaultTo('viewer');
      table.primary(['user_id', 'politician_id']);
    })
    .then(() => {
      return knex.schema
        .raw('CREATE INDEX idx_mentions_politician_time ON mentions(politician_id, published_at DESC)')
        .raw('CREATE INDEX idx_mentions_sentiment ON mentions(politician_id, sentiment)')
        .raw('CREATE INDEX idx_mentions_platform ON mentions(politician_id, platform)')
        .raw('CREATE INDEX idx_snapshots_politician_window ON sentiment_snapshots(politician_id, window_start DESC)')
        .raw('CREATE INDEX idx_issues_politician ON constituency_issues(politician_id, mention_count DESC)');
    });
};

exports.down = function(knex) {
  return knex.schema
    .dropTableIfExists('user_politicians')
    .dropTableIfExists('users')
    .dropTableIfExists('social_posts')
    .dropTableIfExists('constituency_issues')
    .dropTableIfExists('sentiment_snapshots')
    .dropTableIfExists('mentions')
    .dropTableIfExists('politicians');
};