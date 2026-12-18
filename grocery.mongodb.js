// Select the groceryDB database (equivalent to: use groceryDB)
db = db.getSiblingDB("groceryDB");

// Setup: reset collection and insert initial inventory
db.items.drop();
print("--- Setup: Insert Initial Items ---");
printjson(
  db.items.insertMany([
    { id: 1, name: "Basmati Rice", category: "Grains", unit: "1 kg", price: 120, stock: 50 },
    { id: 2, name: "Toor Dal", category: "Pulses", unit: "1 kg", price: 160, stock: 0 },
    { id: 3, name: "Butter", category: "Dairy", unit: "100 g", price: 56, stock: 30 },
    { id: 4, name: "Milk", category: "Dairy", unit: "1 litre", price: 62, stock: 25 },
    { id: 5, name: "Wheat Flour", category: "Grains", unit: "5 kg", price: 240, stock: 0 },
    { id: 6, name: "Sugar", category: "Staples", unit: "1 kg", price: 48, stock: 35 }
  ])
);

// Q5. New item: Insert Dairy item id 7 ("Paneer") and display all Dairy items
print("\n--- Q5: Insert Paneer & Display All Dairy Items ---");
printjson(
  db.items.insertOne({
    id: 7,
    name: "Paneer",
    category: "Dairy",
    unit: "200 g",
    price: 85,
    stock: 20
  })
);
printjson(db.items.find({ category: "Dairy" }).toArray());

// Q6. Price search: Display only name and price of items priced from 50 to 130 (inclusive)
print("\n--- Q6: Items Priced 50 to 130 (name & price only) ---");
printjson(
  db.items
    .find({ price: { $gte: 50, $lte: 130 } }, { _id: 0, name: 1, price: 1 })
    .toArray()
);

// Q7. Available groceries: Grains and Staples with stock >= 1, sorted by price low to high
print("\n--- Q7: In-stock Grains and Staples Sorted by Price (Low to High) ---");
printjson(
  db.items
    .find({
      category: { $in: ["Grains", "Staples"] },
      stock: { $gte: 1 }
    })
    .sort({ price: 1 })
    .toArray()
);

// Q8. Price revision: Increase price of every Dairy item by 3, then add tag "fresh" to id 4 without duplicates
print("\n--- Q8: Price Revision (+3 Dairy) & Add Tag 'fresh' to id 4 ---");
printjson(
  db.items.updateMany(
    { category: "Dairy" },
    { $inc: { price: 3 } }
  )
);
printjson(
  db.items.updateOne(
    { id: 4 },
    { $addToSet: { tags: "fresh" } }
  )
);
printjson(db.items.find({ category: "Dairy" }).toArray());

// Q9. End-of-day stock update using a single ordered bulkWrite() call
print("\n--- Q9: End-of-Day Bulk Stock Update ---");
printjson(
  db.items.bulkWrite(
    [
      {
        insertOne: {
          document: {
            id: 8,
            name: "Curd",
            category: "Dairy",
            unit: "400 g",
            price: 45,
            stock: 18
          }
        }
      },
      {
        updateOne: {
          filter: { id: 1 },
          update: { $inc: { stock: -5 } }
        }
      },
      {
        updateOne: {
          filter: { id: 50 },
          update: { $set: { price: 99 } },
          upsert: true
        }
      },
      {
        deleteMany: {
          filter: { stock: 0 }
        }
      }
    ],
    { ordered: true }
  )
);

print("\n--- Final Collection State ---");
printjson(db.items.find().toArray());
