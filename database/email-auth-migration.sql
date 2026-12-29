-- Run this once in Azure SQL database kanchkriti-db before deploying the email-auth backend.
-- Existing customer rows are preserved. Phone data becomes optional for legacy records.

IF COL_LENGTH('dbo.Customers', 'phone_number') IS NOT NULL
    ALTER TABLE dbo.Customers ALTER COLUMN phone_number VARCHAR(20) NULL;
GO

IF COL_LENGTH('dbo.OtpVerifications', 'phone_number') IS NOT NULL
    ALTER TABLE dbo.OtpVerifications ALTER COLUMN phone_number VARCHAR(20) NULL;
GO

IF COL_LENGTH('dbo.Customers', 'is_email_verified') IS NULL
BEGIN
    ALTER TABLE dbo.Customers ADD is_email_verified BIT NOT NULL
        CONSTRAINT DF_Customers_is_email_verified DEFAULT (0);
END;
GO

IF COL_LENGTH('dbo.OtpVerifications', 'email_address') IS NULL
    ALTER TABLE dbo.OtpVerifications ADD email_address NVARCHAR(320) NULL;
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_OtpVerifications_EmailSignup' AND object_id = OBJECT_ID('dbo.OtpVerifications'))
    CREATE INDEX IX_OtpVerifications_EmailSignup
        ON dbo.OtpVerifications (email_address, purpose, verified_at, expires_at, created_at);
GO
