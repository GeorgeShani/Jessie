Promise.reject(new Error("nobody catches me"));
setTimeout(() => console.log("this line never prints"), 1000);
