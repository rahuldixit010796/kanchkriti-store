-- Run once in kanchkriti-db before using the /admin product dashboard.
IF OBJECT_ID('dbo.StoreProducts', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.StoreProducts (
        product_id NVARCHAR(100) NOT NULL PRIMARY KEY,
        name NVARCHAR(200) NOT NULL,
        category NVARCHAR(100) NOT NULL,
        description NVARCHAR(2000) NOT NULL,
        price DECIMAL(12,2) NULL,
        stock INT NOT NULL CONSTRAINT DF_StoreProducts_Stock DEFAULT (0),
        cod_enabled BIT NOT NULL CONSTRAINT DF_StoreProducts_Cod DEFAULT (0),
        advance_payment_required BIT NOT NULL CONSTRAINT DF_StoreProducts_Advance DEFAULT (0),
        image_url NVARCHAR(2048) NULL,
        is_active BIT NOT NULL CONSTRAINT DF_StoreProducts_Active DEFAULT (1),
        created_at DATETIME2 NOT NULL CONSTRAINT DF_StoreProducts_Created DEFAULT SYSUTCDATETIME(),
        updated_at DATETIME2 NOT NULL CONSTRAINT DF_StoreProducts_Updated DEFAULT SYSUTCDATETIME()
    );
END;
GO

-- Home hero slideshow images. Uploads are stored in Azure Blob Storage and
-- their public URLs are kept here in display order.
IF OBJECT_ID('dbo.HeroImages', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.HeroImages (
        image_id INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
        image_url NVARCHAR(2048) NOT NULL,
        image_order INT NOT NULL CONSTRAINT DF_HeroImages_Order DEFAULT (1),
        is_deleted BIT NOT NULL CONSTRAINT DF_HeroImages_IsDeleted DEFAULT (0),
        created_at DATETIME2 NOT NULL CONSTRAINT DF_HeroImages_Created DEFAULT SYSUTCDATETIME()
    );
END;
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_HeroImages_ActiveOrder' AND object_id = OBJECT_ID('dbo.HeroImages'))
    CREATE INDEX IX_HeroImages_ActiveOrder ON dbo.HeroImages (is_deleted, image_order, image_id);
GO

-- Kanchkriti catalogue taxonomy used by the customer category navigation.
IF OBJECT_ID('dbo.Categories', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.Categories (
        category_id INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
        category_name NVARCHAR(100) NOT NULL,
        category_slug NVARCHAR(120) NOT NULL,
        is_active BIT NOT NULL CONSTRAINT DF_Categories_Active DEFAULT (1),
        created_at DATETIME2 NOT NULL CONSTRAINT DF_Categories_Created DEFAULT SYSUTCDATETIME(),
        CONSTRAINT UQ_Categories_Slug UNIQUE (category_slug)
    );
END;
GO

IF OBJECT_ID('dbo.SubCategories', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.SubCategories (
        subcategory_id INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
        category_id INT NOT NULL,
        subcategory_group NVARCHAR(100) NULL,
        subcategory_name NVARCHAR(120) NOT NULL,
        subcategory_slug NVARCHAR(140) NOT NULL,
        is_active BIT NOT NULL CONSTRAINT DF_SubCategories_Active DEFAULT (1),
        created_at DATETIME2 NOT NULL CONSTRAINT DF_SubCategories_Created DEFAULT SYSUTCDATETIME(),
        CONSTRAINT UQ_SubCategories_Slug UNIQUE (subcategory_slug),
        CONSTRAINT FK_SubCategories_Categories FOREIGN KEY (category_id) REFERENCES dbo.Categories(category_id)
    );
END;
GO

INSERT INTO dbo.Categories (category_name, category_slug)
SELECT category_name, category_slug
FROM (VALUES
    ('Sale', 'sale'),
    ('Decor', 'decor'),
    ('Art & Craft', 'art-craft'),
    ('Accessories', 'accessories'),
    ('Gifts', 'gifts'),
    ('Interior', 'interior'),
    ('Exterior', 'exterior'),
    ('Plants', 'plants')
) AS NewCategories(category_name, category_slug)
WHERE NOT EXISTS (SELECT 1 FROM dbo.Categories current_category WHERE current_category.category_slug = NewCategories.category_slug);
GO

INSERT INTO dbo.SubCategories (category_id, subcategory_group, subcategory_name, subcategory_slug)
SELECT category_id, subcategory_group, subcategory_name, subcategory_slug
FROM (VALUES
    ('art-craft', 'Craft', 'Stone Craft', 'stone-craft'),
    ('art-craft', 'Craft', 'Bamboo Craft', 'bamboo-craft'),
    ('art-craft', 'Craft', 'Wooden Craft', 'wooden-craft'),
    ('art-craft', 'Craft', 'Glass Craft', 'glass-craft'),
    ('art-craft', 'Craft', 'Metal Craft', 'metal-craft'),
    ('art-craft', 'Art', 'Madhubani Painting', 'madhubani-painting'),
    ('art-craft', 'Art', 'Manjusha Art', 'manjusha-art'),
    ('art-craft', 'Art', 'Tikuli Art', 'tikuli-art'),
    ('art-craft', 'Art', 'Mandala Art', 'mandala-art'),
    ('art-craft', 'Art', 'Gond Painting', 'gond-painting'),
    ('decor', NULL, 'Home Decor', 'home-decor'),
    ('decor', NULL, 'Wall Decor', 'wall-decor'),
    ('gifts', NULL, 'Gifts by Occasion', 'gifts-by-occasion'),
    ('gifts', NULL, 'Gifts by Price', 'gifts-by-price'),
    ('gifts', NULL, 'Gifts by Recipient', 'gifts-by-recipient'),
    ('interior', NULL, 'Interior Decor', 'interior-decor'),
    ('exterior', NULL, 'Exterior Decor', 'exterior-decor'),
    ('plants', NULL, 'Indoor Plants', 'indoor-plants'),
    ('plants', NULL, 'Outdoor Plants', 'outdoor-plants')
) AS NewSubCategories(category_slug, subcategory_group, subcategory_name, subcategory_slug)
INNER JOIN dbo.Categories category ON category.category_slug = NewSubCategories.category_slug
WHERE NOT EXISTS (SELECT 1 FROM dbo.SubCategories current_subcategory WHERE current_subcategory.subcategory_slug = NewSubCategories.subcategory_slug);
GO

IF COL_LENGTH('dbo.StoreProducts', 'is_deleted') IS NULL
    ALTER TABLE dbo.StoreProducts ADD is_deleted BIT NOT NULL CONSTRAINT DF_StoreProducts_IsDeleted DEFAULT (0);
GO

IF COL_LENGTH('dbo.StoreProducts', 'is_created') IS NULL
    ALTER TABLE dbo.StoreProducts ADD is_created BIT NOT NULL CONSTRAINT DF_StoreProducts_IsCreated DEFAULT (1);
GO

IF COL_LENGTH('dbo.StoreProducts', 'deleted_at') IS NULL
    ALTER TABLE dbo.StoreProducts ADD deleted_at DATETIME2 NULL;
GO

UPDATE dbo.StoreProducts
SET is_deleted = CASE WHEN is_active = 1 THEN 0 ELSE 1 END,
    is_created = 1,
    deleted_at = CASE WHEN is_active = 1 THEN NULL ELSE COALESCE(deleted_at, updated_at, created_at) END;
GO

IF OBJECT_ID('dbo.StoreProductImages', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.StoreProductImages (
        image_id INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
        product_id NVARCHAR(100) NOT NULL,
        image_url NVARCHAR(2048) NOT NULL,
        image_order INT NOT NULL CONSTRAINT DF_StoreProductImages_Order DEFAULT (1),
        is_deleted BIT NOT NULL CONSTRAINT DF_StoreProductImages_IsDeleted DEFAULT (0),
        created_at DATETIME2 NOT NULL CONSTRAINT DF_StoreProductImages_Created DEFAULT SYSUTCDATETIME()
    );
END;
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_StoreProductImages_Product' AND object_id = OBJECT_ID('dbo.StoreProductImages'))
    CREATE INDEX IX_StoreProductImages_Product ON dbo.StoreProductImages (product_id, is_deleted, image_order);
GO

-- Seed the current catalogue only when it is empty.
IF NOT EXISTS (SELECT 1 FROM dbo.StoreProducts)
BEGIN
    INSERT INTO dbo.StoreProducts (product_id, name, category, description, price, stock, cod_enabled, advance_payment_required, image_url)
    VALUES
    ('lamp-collection', 'Colour Mosaic Lamp Collection', 'Mosaic Lamps', 'Handcrafted colour mosaic lamp forms that bring traditional art into modern spaces.', NULL, 10, 1, 0, NULL),
    ('madhubani-pot', 'Madhubani Mosaic Pot', 'Mosaic Pots', 'A handcrafted mosaic pot inspired by Madhubani art, paired with a natural indoor plant.', NULL, 10, 1, 0, NULL),
    ('mandala-pot', 'Mandala Mosaic Pot', 'Mosaic Pots', 'A vibrant mosaic pot with natural indoor plant and mandala-inspired art.', NULL, 10, 1, 0, NULL),
    ('lucky-bamboo', 'Mosaic Flower Pot', 'Flower Pots', 'A handcrafted mosaic flower pot with a natural lucky bamboo plant.', NULL, 10, 0, 1, NULL);
END;
GO

-- Keep Art and Craft as separate top-level categories.
INSERT INTO dbo.Categories (category_name, category_slug)
SELECT category_name, category_slug
FROM (VALUES ('Art', 'art'), ('Craft', 'craft')) AS SeparateCategories(category_name, category_slug)
WHERE NOT EXISTS (SELECT 1 FROM dbo.Categories current_category WHERE current_category.category_slug = SeparateCategories.category_slug);
GO

UPDATE subcategory
SET category_id = category.category_id
FROM dbo.SubCategories subcategory
INNER JOIN dbo.Categories category ON category.category_slug = CASE WHEN subcategory.subcategory_group = 'Art' THEN 'art' ELSE 'craft' END
WHERE subcategory.subcategory_group IN ('Art', 'Craft');
GO

UPDATE dbo.Categories
SET is_active = 0
WHERE category_slug = 'art-craft';
GO
