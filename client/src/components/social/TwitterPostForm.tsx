// Prepare the final payload
  const finalPayload: any = {
    post: content,
    platforms: selectedPlatforms,
  };

  // Add Twitter thread options if Twitter is selected
  if (selectedPlatforms.includes("twitter") && content.includes("\n\n")) {
    finalPayload.twitterOptions = {
      thread: true,
      threadNumber: true
    };
  }

    // Add Twitter thread options if content contains multiple paragraphs
    if (finalPayload.platforms.includes('twitter') && finalPayload.post.includes('\n\n')) {
      finalPayload.twitterOptions = {
        thread: true,
        threadNumber: true
      };
    }

    // Debug: log the final data being sent
    console.log("Debug - Final API request payload:", finalPayload);