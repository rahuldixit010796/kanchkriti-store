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
