const bcrypt = require("bcryptjs");
const prisma = require("../lib/prisma");


const s3Options = {
  bucket: process.env.S3_BUCKET,
  region: process.env.S3_REGION,
  endpoint: process.env.S3_ENDPOINT,
  forcePathStyle: true,
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY_ID,
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY,
  },
};

async function buildAdminRouter() {
  const { default: AdminJS, ComponentLoader } = await import("adminjs");
  const AdminJSExpress = (await import("@adminjs/express")).default;
  const { Database, Resource, getModelByName } = await import("@adminjs/prisma");
  const uploadFeature = (await import("@adminjs/upload")).default;

  AdminJS.registerAdapter({ Database, Resource });
  const componentLoader = new ComponentLoader();

  const admin = new AdminJS({
    componentLoader,
    rootPath: "/admin",
    branding: { companyName: "Shookie Admin", softwareBrothers: false },
    resources: [
      {
        resource: { model: getModelByName("User"), client: prisma },
        options: {
          properties: { password: { isVisible: false } },
          listProperties: ["id", "name", "email", "role"],
        },
      },
      {
        resource: { model: getModelByName("Category"), client: prisma },
        options: {
          properties: {
            slug: { isVisible: { list: true, edit: false, filter: true, show: true } },
          },
        },
      },
      {
        resource: { model: getModelByName("Product"), client: prisma },
      },
      {
        resource: { model: getModelByName("ProductImage"), client: prisma },
        features: [
          uploadFeature({
            componentLoader,
            provider: { aws: s3Options },
            properties: { key: "imageUrl", bucket: "bucket" },
            uploadPath: (record, filename) => `products/${Date.now()}-${filename}`,
          }),
        ],
      },
      {
        resource: { model: getModelByName("Order"), client: prisma },
        options: {
          editProperties: ["status", "notes"],
        },
      },
      {
        resource: { model: getModelByName("OrderItem"), client: prisma },
        options: {
          actions: {
            new: { isAccessible: false },
            edit: { isAccessible: false },
            delete: { isAccessible: false },
          },
        },
      },
      {
        resource: { model: getModelByName("PaymentSetting"), client: prisma },
        features: [
          uploadFeature({
            componentLoader,
            provider: { aws: s3Options },
            properties: { key: "qrisImageUrl", bucket: "bucket" },
            uploadPath: (record, filename) => `payment/${Date.now()}-${filename}`,
          }),
        ],
      },
    ],
  });

  const router = AdminJSExpress.buildAuthenticatedRouter(
    admin,
    {
      authenticate: async (email, password) => {
        const user = await prisma.user.findUnique({ where: { email } });
        if (user && user.role === "admin" && (await bcrypt.compare(password, user.password))) {
          return user;
        }
        return null;
      },
      cookiePassword: process.env.ADMIN_COOKIE_SECRET || "change-this-secret",
    },
    null,
    {
      resave: false,
      saveUninitialized: false,
      secret: process.env.ADMIN_COOKIE_SECRET || "change-this-secret",
    },
  );

  return { admin, router };
}

module.exports = { buildAdminRouter };
