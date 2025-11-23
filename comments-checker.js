// Script to check for comments on a post via Ayrshare API
import fetch from 'node-fetch';

const API_KEY = process.env.AYRSHARE_API_KEY;
const PROFILE_KEY = "808085E3-3EE243B0-88D86519-719FD1AC"; // Fetched from database
const POST_ID = "Ut1fWU6XkqkMayHGnJZ";  // The post ID you specified

// Function to fetch post details to verify it exists
async function fetchPostDetails() {
  try {
    console.log("Fetching post details to verify it exists...");
    const response = await fetch(`https://api.ayrshare.com/api/post/${POST_ID}`, {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${API_KEY}`,
        "Profile-Key": PROFILE_KEY,
        "Content-Type": "application/json"
      }
    });
    
    if (!response.ok) {
      throw new Error(`API request failed with status ${response.status}: ${response.statusText}`);
    }
    
    const data = await response.json();
    console.log("Post Details:", JSON.stringify(data, null, 2));
    return data;
  } catch (error) {
    console.error("Error fetching post details:", error.message);
    return { error: error.message };
  }
}

// Function to fetch comments for a post
async function fetchComments() {
  try {
    console.log(`Fetching comments for post ID: ${POST_ID}...`);
    const response = await fetch(`https://api.ayrshare.com/api/comments/${POST_ID}`, {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${API_KEY}`,
        "Profile-Key": PROFILE_KEY,
        "Content-Type": "application/json"
      }
    });
    
    if (!response.ok) {
      throw new Error(`API request failed with status ${response.status}: ${response.statusText}`);
    }
    
    const data = await response.json();
    console.log("Comments Response:", JSON.stringify(data, null, 2));
    
    // Process each platform's comments arrays
    let totalComments = 0;
    const platforms = ["instagram", "tiktok", "facebook", "twitter", "youtube"];
    
    platforms.forEach(platform => {
      if (data[platform] && Array.isArray(data[platform]) && data[platform].length > 0) {
        console.log(`\n=== ${platform.toUpperCase()} Comments ===`);
        data[platform].forEach((comment, index) => {
          console.log(`Comment #${index + 1}:`);
          console.log(`- Username: ${comment.username}`);
          console.log(`- Text: ${comment.text}`);
          console.log(`- Created: ${comment.createdAt}`);
          console.log(`- Likes: ${comment.likes || 0}`);
          console.log("-------------------------");
          totalComments++;
        });
      }
    });
    
    if (totalComments === 0) {
      console.log("\nNo comments found for this post on any platform.");
      console.log(`Last checked: ${data.lastUpdated}`);
      console.log(`Next scheduled check: ${data.nextUpdate}`);
    }
    
    return data;
  } catch (error) {
    console.error("Error fetching comments:", error.message);
    return { error: error.message };
  }
}

// Function to list all recent posts
async function listRecentPosts() {
  try {
    console.log("Fetching recent posts...");
    const response = await fetch(`https://api.ayrshare.com/api/history`, {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${API_KEY}`,
        "Profile-Key": PROFILE_KEY,
        "Content-Type": "application/json"
      }
    });
    
    if (!response.ok) {
      throw new Error(`API request failed with status ${response.status}: ${response.statusText}`);
    }
    
    const data = await response.json();
    
    // Display post IDs for reference
    const posts = data.history || [];
    
    if (posts.length > 0) {
      console.log(`\n=== Found ${posts.length} Recent Posts ===`);
      
      // Find our specific post
      const targetPost = posts.find(post => post.id === POST_ID);
      
      if (targetPost) {
        console.log("\n=== Target Post Details ===");
        console.log(`- ID: ${targetPost.id}`);
        console.log(`- Platforms: ${targetPost.platforms.join(', ')}`);
        console.log(`- Status: ${targetPost.status}`);
        console.log(`- Created: ${targetPost.created}`);
        console.log(`- Text: ${targetPost.post.substring(0, 100)}${targetPost.post.length > 100 ? '...' : ''}`);
        
        console.log("\n=== Platform Specific Post IDs ===");
        if (targetPost.postIds && targetPost.postIds.length > 0) {
          targetPost.postIds.forEach((platformPost, idx) => {
            console.log(`Platform #${idx + 1}: ${platformPost.platform}`);
            console.log(`- Status: ${platformPost.status}`);
            console.log(`- ID: ${platformPost.id}`);
            console.log(`- URL: ${platformPost.postUrl || 'N/A'}`);
            console.log("-------------------------");
          });
        }
      } else {
        console.log(`\n⚠️ Could not find post with ID: ${POST_ID}`);
        
        // Show the first 3 posts for reference
        console.log("\n=== Recent Posts for Reference ===");
        posts.slice(0, 3).forEach((post, index) => {
          console.log(`Post #${index + 1}:`);
          console.log(`- ID: ${post.id}`);
          console.log(`- Platform: ${post.platforms.join(', ')}`);
          console.log(`- Created: ${post.created}`);
          console.log("-------------------------");
        });
      }
    } else {
      console.log("\nNo recent posts found.");
    }
    
    return data;
  } catch (error) {
    console.error("Error listing recent posts:", error.message);
    return { error: error.message };
  }
}

// Main execution function
async function main() {
  // First, list recent posts to see what's available
  await listRecentPosts();
  
  // Then check the specific post
  await fetchPostDetails();
  
  // Finally, fetch comments
  await fetchComments();
}

// Execute the main function
main();