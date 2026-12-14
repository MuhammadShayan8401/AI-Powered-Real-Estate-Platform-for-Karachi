-- Aashiana Phase 1 schema (PostgreSQL). Generated from app/models.py; the API also creates it on startup.
-- Optional for Sprint 7: CREATE EXTENSION IF NOT EXISTS postgis;  (docker-compose uses the postgis/postgis image)

CREATE TABLE locations (
	id SERIAL NOT NULL, 
	name VARCHAR(80) NOT NULL, 
	latitude FLOAT NOT NULL, 
	longitude FLOAT NOT NULL, 
	rate_per_sq_yd FLOAT, 
	rent_per_month FLOAT, 
	growth_pct FLOAT, 
	note VARCHAR(255) NOT NULL, 
	is_sample BOOLEAN NOT NULL, 
	PRIMARY KEY (id)
);

CREATE UNIQUE INDEX ix_locations_name ON locations (name);

CREATE TABLE users (
	id SERIAL NOT NULL, 
	email VARCHAR(255) NOT NULL, 
	name VARCHAR(120) NOT NULL, 
	phone VARCHAR(40), 
	password_hash VARCHAR(255) NOT NULL, 
	role VARCHAR(10) NOT NULL, 
	is_active BOOLEAN NOT NULL, 
	created_at TIMESTAMP WITH TIME ZONE NOT NULL, 
	PRIMARY KEY (id)
);

CREATE UNIQUE INDEX ix_users_email ON users (email);

CREATE TABLE area_scores (
	id SERIAL NOT NULL, 
	location_id INTEGER NOT NULL, 
	factor VARCHAR(40) NOT NULL, 
	value FLOAT NOT NULL, 
	PRIMARY KEY (id), 
	CONSTRAINT uq_area_factor UNIQUE (location_id, factor), 
	FOREIGN KEY(location_id) REFERENCES locations (id) ON DELETE CASCADE
);

CREATE INDEX ix_area_scores_location_id ON area_scores (location_id);

CREATE TABLE development_items (
	id SERIAL NOT NULL, 
	area_id INTEGER NOT NULL, 
	title VARCHAR(200) NOT NULL, 
	description TEXT NOT NULL, 
	source_url VARCHAR(500) NOT NULL, 
	verified_at TIMESTAMP WITH TIME ZONE, 
	created_at TIMESTAMP WITH TIME ZONE NOT NULL, 
	PRIMARY KEY (id), 
	FOREIGN KEY(area_id) REFERENCES locations (id) ON DELETE CASCADE
);

CREATE INDEX ix_development_items_area_id ON development_items (area_id);

CREATE TABLE price_checks (
	id SERIAL NOT NULL, 
	user_id INTEGER NOT NULL, 
	kind VARCHAR(20) NOT NULL, 
	summary VARCHAR(300) NOT NULL, 
	result VARCHAR(300) NOT NULL, 
	created_at TIMESTAMP WITH TIME ZONE NOT NULL, 
	PRIMARY KEY (id), 
	FOREIGN KEY(user_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE INDEX ix_price_checks_user_id ON price_checks (user_id);
CREATE INDEX ix_price_checks_created_at ON price_checks (created_at);

CREATE TABLE properties (
	id SERIAL NOT NULL, 
	owner_id INTEGER NOT NULL, 
	location_id INTEGER NOT NULL, 
	title VARCHAR(160) NOT NULL, 
	description TEXT NOT NULL, 
	mode VARCHAR(8) NOT NULL, 
	type VARCHAR(12) NOT NULL, 
	status VARCHAR(20) NOT NULL, 
	price FLOAT NOT NULL, 
	size FLOAT NOT NULL, 
	unit VARCHAR(8) NOT NULL, 
	size_sqft FLOAT NOT NULL, 
	beds INTEGER NOT NULL, 
	baths INTEGER NOT NULL, 
	parking BOOLEAN NOT NULL, 
	furnished VARCHAR(16) NOT NULL, 
	address VARCHAR(255) NOT NULL, 
	landmark VARCHAR(160) NOT NULL, 
	latitude FLOAT NOT NULL, 
	longitude FLOAT NOT NULL, 
	seller_name VARCHAR(120) NOT NULL, 
	seller_phone VARCHAR(40) NOT NULL, 
	seller_email VARCHAR(255) NOT NULL, 
	rejection_reason TEXT, 
	is_sample BOOLEAN NOT NULL, 
	cover_image VARCHAR(255), 
	cover_alt VARCHAR(255), 
	created_at TIMESTAMP WITH TIME ZONE NOT NULL, 
	updated_at TIMESTAMP WITH TIME ZONE NOT NULL, 
	submitted_at TIMESTAMP WITH TIME ZONE, 
	moderated_at TIMESTAMP WITH TIME ZONE, 
	PRIMARY KEY (id), 
	FOREIGN KEY(owner_id) REFERENCES users (id) ON DELETE CASCADE, 
	FOREIGN KEY(location_id) REFERENCES locations (id)
);

CREATE INDEX ix_properties_type ON properties (type);
CREATE INDEX ix_properties_owner_id ON properties (owner_id);
CREATE INDEX ix_properties_status ON properties (status);
CREATE INDEX ix_properties_status_mode_price ON properties (status, mode, price);
CREATE INDEX ix_properties_location_id ON properties (location_id);
CREATE INDEX ix_properties_geo ON properties (latitude, longitude);
CREATE INDEX ix_properties_size_sqft ON properties (size_sqft);

CREATE TABLE refresh_tokens (
	id SERIAL NOT NULL, 
	user_id INTEGER NOT NULL, 
	token_hash VARCHAR(64) NOT NULL, 
	expires_at TIMESTAMP WITH TIME ZONE NOT NULL, 
	revoked_at TIMESTAMP WITH TIME ZONE, 
	created_at TIMESTAMP WITH TIME ZONE NOT NULL, 
	PRIMARY KEY (id), 
	FOREIGN KEY(user_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE INDEX ix_refresh_tokens_user_id ON refresh_tokens (user_id);
CREATE UNIQUE INDEX ix_refresh_tokens_token_hash ON refresh_tokens (token_hash);

CREATE TABLE favorites (
	id SERIAL NOT NULL, 
	user_id INTEGER NOT NULL, 
	property_id INTEGER NOT NULL, 
	created_at TIMESTAMP WITH TIME ZONE NOT NULL, 
	PRIMARY KEY (id), 
	CONSTRAINT uq_favorite UNIQUE (user_id, property_id), 
	FOREIGN KEY(user_id) REFERENCES users (id) ON DELETE CASCADE, 
	FOREIGN KEY(property_id) REFERENCES properties (id) ON DELETE CASCADE
);

CREATE INDEX ix_favorites_user_id ON favorites (user_id);
CREATE INDEX ix_favorites_property_id ON favorites (property_id);

CREATE TABLE property_images (
	id SERIAL NOT NULL, 
	property_id INTEGER NOT NULL, 
	url TEXT NOT NULL, 
	position INTEGER NOT NULL, 
	PRIMARY KEY (id), 
	FOREIGN KEY(property_id) REFERENCES properties (id) ON DELETE CASCADE
);

CREATE INDEX ix_property_images_property_id ON property_images (property_id);
