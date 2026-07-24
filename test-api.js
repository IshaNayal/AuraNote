const fetch = require('node-fetch'); // or just use global fetch in Node 18+

async function testApi() {
  try {
    const response = await fetch("https://dev.to/api/articles?tag=ai", {
      headers: {
        "api-key": "JvhJJqQoXt4yupp2ZrT7zJqx"
      }
    });
    console.log("Status:", response.status);
    const data = await response.json();
    console.log("Data type:", Array.isArray(data) ? 'Array' : typeof data);
    if (Array.isArray(data)) {
        console.log("Array length:", data.length);
        if(data.length > 0) {
            console.log("First item:", data[0].title);
        }
    } else {
        console.log("Data:", data);
    }
  } catch (err) {
    console.error("Error:", err);
  }
}

testApi();
