const axios = require("axios");

// 🔐 Paste ONLY your access_token here
const TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiJtYW5hbjA2NDcuYmUyM0BjaGl0a2FyYS5lZHUuaW4iLCJleHAiOjE3Nzc5NjMyMzMsImlhdCI6MTc3Nzk2MjMzMywiaXNzIjoiQWZmb3JkIE1lZGljYWwgVGVjaG5vbG9naWVzIFByaXZhdGUgTGltaXRlZCIsImp0aSI6IjE3M2EzOTZiLTNlMGItNDNlOS04MGRkLTZjNDhiYzFjNmRlZiIsImxvY2FsZSI6ImVuLUlOIiwibmFtZSI6Im1hbmFuIG1ha2FuIiwic3ViIjoiMzkyOTBkMDktMTJkMS00MDZjLWFkMDgtZDI2YTUxMDMxZWU5In0sImVtYWlsIjoibWFuYW4wNjQ3LmJlMjNAY2hpdGthcmEuZWR1LmluIiwibmFtZSI6Im1hbmFuIG1ha2FuIiwicm9sbE5vIjoiMjMxMDk5MDY0NyIsImFjY2Vzc0NvZGUiOiJFWGZ2RHAiLCJjbGllbnRJRCI6IjM5MjkwZDA5LTEyZDEtNDA2Yy1hZDA4LWQyNmE1MTAzMWVlOSIsImNsaWVudFNlY3JldCI6IkRtQmViVVNCblhFdFpwVWcifQ.5gOpah1jtfg6ITL01bGBnYyoTMJohkcJMFfMgnmYI3w".trim();
console.log("Token:", TOKEN);
console.log("Length:", TOKEN.length);

const priorityMap = {
  Placement: 3,
  Result: 2,
  Event: 1
};

async function getTopNotifications() {
  try {
    const response = await axios.get(
  "http://20.207.122.201/evaluation-service/notifications",
  {
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      "Content-Type": "application/json"
    }
  }
);

    // 🔍 Debug (you can remove later)
    console.log("Full API Response:", response.data);

    const notifications = response.data.notifications;

    if (!notifications || notifications.length === 0) {
      console.log("No notifications found.");
      return;
    }

    // 🔽 Sort by priority first, then by latest time
    notifications.sort((a, b) => {
      if (priorityMap[b.Type] !== priorityMap[a.Type]) {
        return priorityMap[b.Type] - priorityMap[a.Type];
      }
      return new Date(b.Timestamp) - new Date(a.Timestamp);
    });

    // 🔝 Get top 10
    const top10 = notifications.slice(0, 10);

    console.log("\nTop 10 Notifications:\n");

    top10.forEach((n, index) => {
      console.log(
        `${index + 1}. [${n.Type}] ${n.Message} - ${n.Timestamp}`
      );
    });

  } catch (error) {
    console.error("❌ Error fetching notifications:");
    
    if (error.response) {
      console.error(error.response.data);
    } else {
      console.error(error.message);
    }
  }
}

getTopNotifications();