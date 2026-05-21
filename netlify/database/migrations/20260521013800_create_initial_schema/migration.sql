CREATE TABLE "client_consumption" (
	"id" serial PRIMARY KEY,
	"client_id" integer NOT NULL,
	"product_id" integer NOT NULL,
	"day_of_week" text NOT NULL,
	"quantity_units" real DEFAULT 0,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "client_equipment" (
	"id" serial PRIMARY KEY,
	"client_id" integer NOT NULL,
	"equipment_id" integer NOT NULL,
	"quantity" integer DEFAULT 1,
	"delivered_at" date,
	"notes" text,
	"status" text DEFAULT 'active'
);
--> statement-breakpoint
CREATE TABLE "clients" (
	"id" serial PRIMARY KEY,
	"name" text NOT NULL,
	"responsible" text,
	"phone" text,
	"whatsapp" text,
	"address" text,
	"region" text,
	"gps_lat" real,
	"gps_lng" real,
	"notes" text,
	"purchase_frequency" text DEFAULT 'weekly',
	"order_day" text,
	"delivery_day" text,
	"cycle_type" text DEFAULT 'weekly',
	"cycle_days" integer DEFAULT 7,
	"active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "equipment" (
	"id" serial PRIMARY KEY,
	"name" text NOT NULL,
	"category" text,
	"description" text,
	"total_quantity" integer DEFAULT 0,
	"active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "equipment_requests" (
	"id" serial PRIMARY KEY,
	"code" varchar(30) NOT NULL UNIQUE,
	"client_id" integer NOT NULL,
	"equipment_id" integer NOT NULL,
	"quantity" integer DEFAULT 1,
	"request_type" text DEFAULT 'new',
	"status" text DEFAULT 'pending',
	"notes" text,
	"requested_at" timestamp DEFAULT now(),
	"resolved_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "exchanges" (
	"id" serial PRIMARY KEY,
	"code" varchar(30) NOT NULL UNIQUE,
	"client_id" integer NOT NULL,
	"product_id" integer NOT NULL,
	"quantity" real NOT NULL,
	"reason" text NOT NULL,
	"authorized_by" text,
	"notes" text,
	"photo_url" text,
	"status" text DEFAULT 'pending',
	"exchange_type" text DEFAULT 'exchange',
	"created_at" timestamp DEFAULT now(),
	"resolved_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "maintenance" (
	"id" serial PRIMARY KEY,
	"code" varchar(30) NOT NULL UNIQUE,
	"client_id" integer NOT NULL,
	"equipment_id" integer NOT NULL,
	"problem" text NOT NULL,
	"reason" text,
	"notes" text,
	"responsible" text,
	"priority" text DEFAULT 'medium',
	"status" text DEFAULT 'open',
	"photo_url" text,
	"scheduled_date" date,
	"resolved_at" timestamp,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "order_items" (
	"id" serial PRIMARY KEY,
	"order_id" integer NOT NULL,
	"product_id" integer NOT NULL,
	"quantity_units" real DEFAULT 0,
	"quantity_packages" real DEFAULT 0,
	"current_stock" real DEFAULT 0,
	"predicted_consumption" real DEFAULT 0
);
--> statement-breakpoint
CREATE TABLE "orders" (
	"id" serial PRIMARY KEY,
	"code" varchar(30) NOT NULL UNIQUE,
	"client_id" integer NOT NULL,
	"order_date" date NOT NULL,
	"delivery_date" date,
	"status" text DEFAULT 'pending',
	"notes" text,
	"total_packages" integer DEFAULT 0,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "products" (
	"id" serial PRIMARY KEY,
	"description" text NOT NULL,
	"category" text,
	"fermentation_type" text,
	"unit_weight" real,
	"package_weight" real,
	"units_per_package" integer,
	"validity" integer,
	"product_type" text DEFAULT 'standard',
	"active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "sequence_counters" (
	"id" serial PRIMARY KEY,
	"prefix" varchar(10) NOT NULL UNIQUE,
	"last_date" varchar(10),
	"counter" integer DEFAULT 0
);
--> statement-breakpoint
ALTER TABLE "client_consumption" ADD CONSTRAINT "client_consumption_client_id_clients_id_fkey" FOREIGN KEY ("client_id") REFERENCES "clients"("id");--> statement-breakpoint
ALTER TABLE "client_consumption" ADD CONSTRAINT "client_consumption_product_id_products_id_fkey" FOREIGN KEY ("product_id") REFERENCES "products"("id");--> statement-breakpoint
ALTER TABLE "client_equipment" ADD CONSTRAINT "client_equipment_client_id_clients_id_fkey" FOREIGN KEY ("client_id") REFERENCES "clients"("id");--> statement-breakpoint
ALTER TABLE "client_equipment" ADD CONSTRAINT "client_equipment_equipment_id_equipment_id_fkey" FOREIGN KEY ("equipment_id") REFERENCES "equipment"("id");--> statement-breakpoint
ALTER TABLE "equipment_requests" ADD CONSTRAINT "equipment_requests_client_id_clients_id_fkey" FOREIGN KEY ("client_id") REFERENCES "clients"("id");--> statement-breakpoint
ALTER TABLE "equipment_requests" ADD CONSTRAINT "equipment_requests_equipment_id_equipment_id_fkey" FOREIGN KEY ("equipment_id") REFERENCES "equipment"("id");--> statement-breakpoint
ALTER TABLE "exchanges" ADD CONSTRAINT "exchanges_client_id_clients_id_fkey" FOREIGN KEY ("client_id") REFERENCES "clients"("id");--> statement-breakpoint
ALTER TABLE "exchanges" ADD CONSTRAINT "exchanges_product_id_products_id_fkey" FOREIGN KEY ("product_id") REFERENCES "products"("id");--> statement-breakpoint
ALTER TABLE "maintenance" ADD CONSTRAINT "maintenance_client_id_clients_id_fkey" FOREIGN KEY ("client_id") REFERENCES "clients"("id");--> statement-breakpoint
ALTER TABLE "maintenance" ADD CONSTRAINT "maintenance_equipment_id_equipment_id_fkey" FOREIGN KEY ("equipment_id") REFERENCES "equipment"("id");--> statement-breakpoint
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_order_id_orders_id_fkey" FOREIGN KEY ("order_id") REFERENCES "orders"("id");--> statement-breakpoint
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_product_id_products_id_fkey" FOREIGN KEY ("product_id") REFERENCES "products"("id");--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_client_id_clients_id_fkey" FOREIGN KEY ("client_id") REFERENCES "clients"("id");