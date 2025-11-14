module.exports = {
    apps: [
      {
        name: "Riseup Champion API V2",
        script: "dist/main.js",
        env: {
          NODE_ENV: "production",
          PORT: 4168
        }
      }
    ]
  };
  