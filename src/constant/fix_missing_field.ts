// import { prisma } from "./src/lib/prisma";

import prisma from "../config/prisma.js";

const categoryProducts: Record<string, string[]> = {
  "Fresh Fruit": [
    "Green Apple",
    "Fresh Indian Malta",
    "Banana",
    "Mango",
    "Watermelon",
  ],
  "Fresh Vegetables": [
    "Chinese Cabbage",
    "Green Lettuce",
    "Eggplant",
    "Big Potatoes",
    "Corn",
    "Fresh Cauliflower",
    "Green Capsicum",
    "Green Chili",
    "Tomato",
    "Onion",
    "Garlic",
    "Carrot",
    "Spinach",
  ],
  "Meat & Fish": [
    "Chicken Breast",
    "Beef",
    "Hilsa Fish",
    "Rohu Fish",
    "Shrimp",
    "Egg",
  ],
  Snacks: ["Potato Chips", "Biscuits", "Chanachur", "Chocolate Bar"],
  Beverages: ["Mango Juice", "Cola Soft Drink", "Green Tea", "Mineral Water"],
  "Bread & Bakery": ["Sliced Bread", "Bun", "Croissant"],
  "Baking Needs": [
    "All Purpose Flour",
    "Sugar",
    "Baking Powder",
    "Cocoa Powder",
  ],
  Cooking: [
    "Basmati Rice",
    "Lentil (Masoor Dal)",
    "Turmeric Powder",
    "Cumin Seeds",
    "Soy Sauce",
  ],
  "Diabetic Food": ["Diabetic Biscuits", "Brown Rice", "Oats"],
  "Dish Detergents": ["Dish Wash Liquid", "Dish Wash Bar", "Scrubber"],
  Oil: ["Soybean Oil", "Mustard Oil", "Olive Oil", "Coconut Oil"],
  "Beauty & Health": ["Hand Wash", "Shampoo", "Body Lotion", "Toothpaste"],
};

const fixMissingFields = async () => {
  try {
    let assignedProducts = 0;

    for (const [categoryName, productNames] of Object.entries(
      categoryProducts,
    )) {
      const category = await prisma.category.findFirst({
        where: { name: categoryName },
        select: { id: true },
      });

      if (!category) {
        throw new Error(`Category "${categoryName}" not found`);
      }

      const result = await prisma.products.updateMany({
        where: {
          name: { in: productNames },
        },
        data: { categoryId: category.id },
      });

      assignedProducts += result.count;
      console.log(`${categoryName}: ${result.count} products assigned`);
    }

    console.log("Products assigned to categories:", assignedProducts);

    const electronics = await prisma.category.upsert({
      where: { name: "Electronics" },
      create: {
        name: "Electronics",
        slug: "electronics",
        description: "Electronic products",
      },
      update: {
        slug: "electronics",
        isDeleted: false,
        status: true,
      },
    });

    const iphone = await prisma.products.updateMany({
      where: { name: "Apple iPhone 17 Pro Max" },
      data: { categoryId: electronics.id },
    });

    const testProduct = await prisma.products.updateMany({
      where: { name: "MD Nahid Hasan Jamil" },
      data: { isDeleted: true, status: false },
    });

    const testCategory = await prisma.category.updateMany({
      where: { name: "dsaddds" },
      data: { isDeleted: true, status: false },
    });

    console.log("iPhone assigned:", iphone.count);
    console.log("Test products removed:", testProduct.count);
    console.log("Test categories removed:", testCategory.count);

    const productDefaults = await prisma.$runCommandRaw({
      update: "Products",
      updates: [
        {
          q: { isDeleted: { $exists: false } },
          u: { $set: { isDeleted: false } },
          multi: true,
        },
        {
          q: { status: { $exists: false } },
          u: { $set: { status: true } },
          multi: true,
        },
        {
          q: { isHighlighted: { $exists: false } },
          u: { $set: { isHighlighted: false } },
          multi: true,
        },
        {
          q: { sale: { $exists: false } },
          u: { $set: { sale: false } },
          multi: true,
        },
        {
          q: { createdAt: { $exists: false } },
          u: { $currentDate: { createdAt: true } },
          multi: true,
        },
        {
          q: { updatedAt: { $exists: false } },
          u: { $currentDate: { updatedAt: true } },
          multi: true,
        },
      ],
      ordered: true,
    });

    const categoryDefaults = await prisma.$runCommandRaw({
      update: "Category",
      updates: [
        {
          q: { isDeleted: { $exists: false } },
          u: { $set: { isDeleted: false } },
          multi: true,
        },
        {
          q: { status: { $exists: false } },
          u: { $set: { status: true } },
          multi: true,
        },
        {
          q: { sortOrder: { $exists: false } },
          u: { $set: { sortOrder: 0 } },
          multi: true,
        },
        {
          q: { createdAt: { $exists: false } },
          u: { $currentDate: { createdAt: true } },
          multi: true,
        },
        {
          q: { updatedAt: { $exists: false } },
          u: { $currentDate: { updatedAt: true } },
          multi: true,
        },
      ],
      ordered: true,
    });

    console.log("Product defaults updated:", productDefaults);
    console.log("Category defaults updated:", categoryDefaults);
  } catch (error) {
    console.error("Fix failed:", error);
  } finally {
    await prisma.$disconnect();
  }
};

fixMissingFields();