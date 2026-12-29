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
