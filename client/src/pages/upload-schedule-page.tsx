import { useState, useEffect, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Clock,
  Upload,
  X,
  Video,
  FileText,
  Youtube,
  ImageIcon,
  Plus,
  AlertCircle,
} from "lucide-react";
import {
  SiTiktok,
  SiInstagram,
  SiYoutube,
  SiLinkedin,
  SiX,
  SiFacebook,
  SiReddit,
  SiThreads,
} from "react-icons/si";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { format, addMinutes } from "date-fns";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Confetti } from "@/components/ui/confetti";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { CheckCircle } from "lucide-react";
import * as React from "react";

// Type definitions and constants
interface PostId {
  status: string;
  id: string;
  postUrl: string;
  platform: string;
  reels?: boolean;
}

interface SuccessResponse {
  status: string;
  posts: Array<{
    status: string;
    errors: string[];
    postIds: PostId[];
    id: string;
    refId: string;
    profileTitle: string;
    post: string;
    scheduleDate?: string;
  }>;
  validate: boolean;
}

type PostType = "short-form" | "long-form" | "text" | "youtube" | "stories";

// Platform icons mapping
const platformIcons: Record<string, React.ComponentType<any>> = {
  tiktok: SiTiktok,
  instagram: SiInstagram,
  youtube: SiYoutube,
  linkedin: SiLinkedin,
  twitter: SiX,
  facebook: SiFacebook,
  reddit: SiReddit,
};

interface ConnectedPlatform {
  platform: string;
  displayName: string;
  username?: string;
  profileUrl?: string;
  userImage?: string;
  lastUpdated?: string;
  status: "active" | "inactive";
}

interface AyrshareUserResponse {
  success: boolean;
  message: string;
  connectedPlatforms: ConnectedPlatform[];
  lastSyncedAt?: string;
}

interface SavedSubreddit {
  id: number;
  userId: number;
  subredditName: string;
  description: string | null;
  createdAt: string;
}

// Update preview state to handle both types
interface MediaPreview {
  url: string;
  uploadedUrl?: string;
  type: string;
  threadIndex?: number;
}

// Utility to process an image file to 9:16 aspect ratio (portrait)
async function processImageTo9x16(file: File, targetWidth = 720, targetHeight = 1280): Promise<File> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onload = function () {
      // Calculate crop area to fit 9:16
      const inputAspect = img.width / img.height;
      const targetAspect = targetWidth / targetHeight;
      let sx = 0, sy = 0, sw = img.width, sh = img.height;
      if (inputAspect > targetAspect) {
        // Image is too wide, crop sides
        sw = img.height * targetAspect;
        sx = (img.width - sw) / 2;
      } else if (inputAspect < targetAspect) {
        // Image is too tall, crop top/bottom
        sh = img.width / targetAspect;
        sy = (img.height - sh) / 2;
      }
      const canvas = document.createElement('canvas');
      canvas.width = targetWidth;
      canvas.height = targetHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) return reject(new Error('Failed to get canvas context'));
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, targetWidth, targetHeight);
      canvas.toBlob((blob) => {
        if (!blob) return reject(new Error('Failed to create image blob'));
        const processedFile = new File([blob], file.name, { type: file.type });
        resolve(processedFile);
      }, file.type);
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

export default function UploadSchedulePage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const [isScheduling, setIsScheduling] = useState(false);
  const [isPosting, setIsPosting] = useState(false);
  const [mediaPreviews, setMediaPreviews] = useState<MediaPreview[]>([]);
  const [thumbnailPreview, setThumbnailPreview] = useState<MediaPreview | null>(
    null,
  );
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [selectedPostType, setSelectedPostType] =
    useState<PostType>("short-form");
  const [successDialogOpen, setSuccessDialogOpen] = useState(false);
  const [successData, setSuccessData] = useState<SuccessResponse | null>(null);
  const [threadEntries, setThreadEntries] = useState<string[]>([""]);
  const [currentThreadIndex, setCurrentThreadIndex] = useState(0);
  const [selectedSubreddits, setSelectedSubreddits] = useState<Set<number>>(new Set());
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);

  // Get current time in UTC
  const now = new Date();
  const utcNow = new Date(now.getTime() + now.getTimezoneOffset() * 60000);
  const defaultScheduleTime = format(
    addMinutes(utcNow, 30),
    "yyyy-MM-dd'T'HH:mm",
  );

  // B2B app - All users have enterprise access
  const subscription = { planType: "enterprise" };
  const isPremium = true;

  // Query to fetch connected social accounts
  const { data: userAccounts, isLoading } = useQuery<AyrshareUserResponse>({
    queryKey: ["/api/social/account-details"],
    queryFn: async () => {
      const response = await apiRequest("/api/social/account-details", {
        method: "GET"
      });
      if (!response.ok) {
        throw new Error(
          `Failed to fetch social accounts: ${await response.text()}`,
        );
      }
      return response.json();
    },
  });

  // Query to fetch saved subreddits
  const { data: savedSubreddits, refetch: refetchSubreddits } = useQuery<SavedSubreddit[]>({
    queryKey: ["/api/social/saved-subreddits"],
    queryFn: async () => {
      const response = await apiRequest("/api/social/saved-subreddits", { method: "GET" });
      if (!response.ok) {
        throw new Error("Failed to fetch saved subreddits");
      }
      return response.json();
    },
  });

  // Mutation to add saved subreddit
  const addSubredditMutation = useMutation({
    mutationFn: async (data: { subredditName: string; description?: string }) => {
      const response = await apiRequest("/api/social/saved-subreddits", { method: "POST", body: data });
      if (!response.ok) {
        throw new Error("Failed to save subreddit");
      }
      return response.json();
    },
    onSuccess: () => {
      refetchSubreddits();
      toast({
        title: "Success",
        description: "Subreddit saved successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to save subreddit",
        variant: "destructive",
      });
    },
  });

  // Mutation to delete saved subreddit
  const deleteSubredditMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await apiRequest(`/api/social/saved-subreddits/${id}`, { method: "DELETE" });
      if (!response.ok) {
        throw new Error("Failed to delete subreddit");
      }
      return response.json();
    },
    onSuccess: () => {
      refetchSubreddits();
      toast({
        title: "Success",
        description: "Subreddit removed successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete subreddit",
        variant: "destructive",
      });
    },
  });



  // Helper functions
  const handleThumbnailPreview = async (file: File) => {
    try {
      console.log("Debug - Creating thumbnail preview");
      setThumbnailPreview({
        url: URL.createObjectURL(file),
        type: file.type,
      });
    } catch (error) {
      console.error("Error creating thumbnail preview:", error);
      toast({
        title: "Error",
        description: "Failed to create thumbnail preview",
        variant: "destructive",
      });
    }
  };

  const uploadFile = async (file: File): Promise<string> => {
    try {
      setIsUploading(true);
      
      console.log("Debug - Uploading file to Ayrshare:", {
        name: file.name,
        size: file.size,
        sizeInMB: Math.round(file.size / (1024 * 1024)),
        type: file.type,
      });

      const formData = new FormData();
      formData.append("media", file);

      const uploadResponse = await fetch("/api/social/upload-media", {
        method: "POST",
        body: formData,
        credentials: "include",
      });

      if (!uploadResponse.ok) {
        const errorText = await uploadResponse.text();
        throw new Error(`Failed to upload media: ${errorText}`);
      }

      const uploadResult = await uploadResponse.json();
      if (!uploadResult.mediaUrls?.[0]) {
        throw new Error("No media URL returned from upload");
      }

      return uploadResult.mediaUrls[0];
    } catch (error: any) {
      console.error("Error in file upload:", error);
      throw error;
    } finally {
      setIsUploading(false);
    }
  };

  // Clean up previews when component unmounts
  useEffect(() => {
    return () => {
      mediaPreviews.forEach((preview) => {
        URL.revokeObjectURL(preview.url);
      });
      if (thumbnailPreview) {
        URL.revokeObjectURL(thumbnailPreview.url);
      }
    };
  }, [mediaPreviews, thumbnailPreview]);

  // Form schema
  const formSchema = (postType: PostType) => {
    return z.object({
      title: z
        .string()
        .max(100, "Title cannot exceed 100 characters")
        .optional(),
      content: postType === "stories" 
        ? z.string().optional()
        : z
            .string()
            .min(1, "Post content is required")
            .refine(
              (content) => {
                if (postType === "text") {
                  const entries = content.split("\n\n");
                  return entries.every((entry) => entry.length <= 280);
                }
                return content.length <= 2200;
              },
              {
                message:
                  postType === "text"
                    ? "Each tweet cannot exceed 280 characters"
                    : "Posts cannot exceed 2,200 characters",
              },
            ),
      scheduledDateTime: z.string().refine((date) => {
        const now = new Date();
        const utcNow = new Date(
          now.getTime() + now.getTimezoneOffset() * 60000,
        );
        const inputDate = new Date(date);
        return inputDate > utcNow;
      }, "Schedule date must be in the future"),
      platforms: z.array(z.string()).min(1, "Select at least one platform"),
      media: postType === "stories" 
        ? z.instanceof(FileList).refine((files) => files && files.length > 0, "Media is required for Stories posts")
        : z.instanceof(FileList).optional(),
      thumbnail: z.instanceof(File).optional(),
      instagramOptions: z
        .object({
          shareReelsFeed: z.boolean().optional(),
        })
        .optional(),
      redditOptions: z
        .object({
          title: z.string().max(300, "Title cannot exceed 300 characters").optional(),
          subreddit: z.string().max(21, "Subreddit name cannot exceed 21 characters").optional(),
          link: z.string().url().optional().or(z.literal("")),
          flair: z.string().max(64, "Flair cannot exceed 64 characters").optional(),
        })
        .optional(),
    });
  };

  type FormValues = z.infer<ReturnType<typeof formSchema>>;

  // Create form with dynamic resolver
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema(selectedPostType)),
    mode: "onChange",
    defaultValues: {
      title: "",
      content: "",
      platforms: [],
      scheduledDateTime: defaultScheduleTime,
      media: undefined,
      thumbnail: undefined,
      instagramOptions: {
        shareReelsFeed: false,
      },
      redditOptions: {
        title: "",
        subreddit: "",
        link: "",
        flair: "",
      },
    },
  });

  // Clear errors when post type changes
  React.useEffect(() => {
    form.clearErrors();
  }, [selectedPostType, form]);

  // Update form validation when post type changes
  useEffect(() => {
    // Clear errors and reset platforms when post type changes
    form.clearErrors();
    form.setValue("platforms", []);
    
    // Only reset the platforms, preserve user's content and title
    const currentValues = form.getValues();
    form.setValue("scheduledDateTime", currentValues.scheduledDateTime || defaultScheduleTime);
    
    // Reset only the media-related fields and options, preserve content
    form.setValue("media", undefined);
    form.setValue("thumbnail", undefined);
    form.setValue("instagramOptions", { shareReelsFeed: false });
    form.setValue("redditOptions", { title: "", subreddit: "", link: "", flair: "" });
  }, [selectedPostType, form, defaultScheduleTime]);

  // Handle file selection for thread media
  const handleThreadMediaUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    threadIndex: number,
  ) => {
    const files = e.target.files;
    if (!files) return;

    // Check if we're exceeding the media limit per tweet
    const currentTweetMediaCount = mediaPreviews.filter(
      (p) => p.threadIndex === threadIndex,
    ).length;
    const newFilesCount = files.length;

    if (currentTweetMediaCount + newFilesCount > 4) {
      toast({
        title: "Error",
        description: "Maximum 4 media items per tweet",
        variant: "destructive",
      });
      return;
    }

    // Process each file
    for (const file of Array.from(files)) {
      try {
        console.log("Debug - Processing thread media:", {
          fileName: file.name,
          fileType: file.type,
          threadIndex,
        });

        // Create preview
        const preview: MediaPreview = {
          url: URL.createObjectURL(file),
          type: file.type,
          threadIndex,
        };

        // Upload file
        const uploadedUrl = await uploadFile(file);
        console.log("Debug - Thread media upload result:", {
          uploadedUrl,
          threadIndex,
        });

        // Update preview with uploaded URL
        preview.uploadedUrl = uploadedUrl;
        setMediaPreviews((prev) => [...prev, preview]);

        console.log("Debug - Updated media previews with new thread media:", {
          preview,
          totalPreviews: mediaPreviews.length + 1,
        });
      } catch (error) {
        console.error("Error uploading thread media:", error);
        toast({
          title: "Error",
          description:
            error instanceof Error ? error.message : "Failed to upload media",
          variant: "destructive",
        });
      }
    }
  };

  // Handle removing media from a thread
  const handleRemoveThreadMedia = (previewIndex: number) => {
    const preview = mediaPreviews[previewIndex];
    if (preview) {
      URL.revokeObjectURL(preview.url);
      setMediaPreviews((prev) => prev.filter((_, i) => i !== previewIndex));
    }
  };

  // Update the mutation function to properly handle Twitter thread content
  const createPostMutation = useMutation({
    mutationFn: async (values: FormValues & { isScheduled?: boolean }) => {
      try {
        if (values.isScheduled) {
          setIsScheduling(true);
        } else {
          setIsPosting(true);
        }

        let mediaUrls: string[] = [];
        let hasVideo = false;
        let thumbnail: string | undefined;

        // First handle media (video) upload
        if (values.media instanceof FileList && values.media.length > 0) {
          const file = values.media[0];
          hasVideo = file.type.startsWith("video/");

          try {
            const uploadedUrl = await uploadFile(file);
            mediaUrls = [uploadedUrl];
            console.log("Debug - Video upload successful:", {
              mediaUrl: uploadedUrl,
              fileType: file.type,
            });
          } catch (uploadError) {
            console.error("Video upload error:", uploadError);
            throw new Error(
              `Video upload failed: ${uploadError instanceof Error ? uploadError.message : "Unknown error"}`,
            );
          }
        }

        // Then handle thumbnail upload if we have one
        if (values.thumbnail instanceof File) {
          try {
            console.log("Debug - Starting thumbnail upload to Ayrshare");
            thumbnail = await uploadFile(values.thumbnail);
            console.log("Debug - Thumbnail upload successful:", thumbnail);
          } catch (thumbnailError) {
            console.error("Thumbnail upload error:", thumbnailError);
            throw new Error(
              `Thumbnail upload failed: ${thumbnailError instanceof Error ? thumbnailError.message : "Unknown error"}`,
            );
          }
        }

        // Create base request object
        const postData: any = {
          post: values.content?.trim() || "",
          platforms: values.platforms,
        };

        // Add mediaUrls if we have them
        if (mediaUrls.length > 0) {
          postData.mediaUrls = mediaUrls;
        }

        // Handle Twitter thread mode - only for actual threads (multiple tweets)
        if (values.platforms.includes("twitter")) {
          console.log("Debug - Processing Twitter thread:", {
            content: values.content || "",
            mediaPreviews,
          });

          // Split content by newlines and filter out separator lines
          const tweets = (values.content || "")
            .split("\n\n")
            .filter((tweet) => tweet.trim() !== "---")
            .map((tweet) => tweet.trim())
            .filter((tweet) => tweet.length > 0);

          console.log("Debug - Processed tweets after filtering:", tweets);

          // Only add thread options if there are actually multiple tweets
          if (tweets.length > 1) {
            // Group media by thread index
            const mediaByThread = mediaPreviews.reduce(
              (acc, preview) => {
                if (preview.threadIndex !== undefined && preview.uploadedUrl) {
                  if (!acc[preview.threadIndex]) {
                    acc[preview.threadIndex] = [];
                  }
                  acc[preview.threadIndex].push(preview.uploadedUrl);
                }
                return acc;
              },
              {} as Record<number, string[]>,
            );

            console.log("Debug - Media grouped by thread:", mediaByThread);

            // Format media URLs according to Ayrshare's expected structure
            const formattedMediaUrls = Object.entries(mediaByThread).map(
              ([index, urls]) => {
                if (urls.length === 1) {
                  return urls[0];
                } else {
                  return urls.reduce(
                    (obj, url, i) => {
                      obj[i + 1] = url;
                      return obj;
                    },
                    {} as Record<string, string>,
                  );
                }
              },
            );

            // Update the post content to use the filtered tweets
            postData.post = tweets.join("\n\n");
            postData.twitterOptions = {
              thread: true,
              threadNumber: true,
              mediaUrls:
                formattedMediaUrls.length > 0 ? formattedMediaUrls : undefined,
            };

            console.log("Debug - Final thread data:", {
              tweets,
              mediaUrls: formattedMediaUrls,
              finalPost: postData.post,
            });
          }
          // For single tweets, no special Twitter options needed
        }

        // Handle YouTube options for both short-form and long-form videos
        if (values.platforms.includes("youtube")) {
          if (!values.title?.trim()) {
            throw new Error("Title is required for YouTube posts");
          }

          postData.youTubeOptions = {
            title: values.title.trim(),
            visibility: "public",
            shorts: selectedPostType === "short-form",
          };

          // Always add thumbnail if available
          if (thumbnail) {
            postData.youTubeOptions.thumbNail = thumbnail;
          } else if (selectedPostType === "long-form") {
            // For long-form videos, warn if no thumbnail is provided
            console.warn("No thumbnail provided for long-form YouTube video");
          }
        }

        // Handle platform-specific options for other platforms in long-form mode
        if (selectedPostType === "long-form") {
          // Handle Facebook options
          if (values.platforms.includes("facebook")) {
            postData.faceBookOptions = {
              title: values.title?.trim() || (values.content || "").substring(0, 100),
            };
            if (thumbnail) {
              postData.faceBookOptions.thumbNail = thumbnail;
            }
          }

          // Handle LinkedIn options
          if (values.platforms.includes("linkedin")) {
            postData.linkedInOptions = {};
            if (thumbnail) {
              postData.linkedInOptions.thumbNail = thumbnail;
            }
          }

          // Handle TikTok options
          if (values.platforms.includes("tiktok")) {
            postData.tiktokOptions = {
              title: values.title?.trim() || (values.content || "").substring(0, 100),
            };
            if (thumbnail) {
              postData.tiktokOptions.thumbNail = thumbnail;
            }
          }
        }

        // Handle Stories post type
        if (selectedPostType === "stories") {
          // Instagram Stories options
          if (values.platforms.includes("instagram")) {
            postData.instagramOptions = {
              ...(postData.instagramOptions || {}),
              stories: true,
            };
          }
          
          // Facebook Stories options
          if (values.platforms.includes("facebook")) {
            postData.faceBookOptions = {
              ...(postData.faceBookOptions || {}),
              stories: true,
            };
          }
        } else {
          // Handle Instagram Reels cover photo (thumbNail) for non-stories posts
          if (values.platforms.includes("instagram") && thumbnail) {
            postData.instagramOptions = {
              ...(postData.instagramOptions || {}),
              thumbNail: thumbnail,
            };
          }
        }

        // Handle Reddit options - Check for selected subreddits posting
        if (values.platforms.includes("reddit") && values.redditOptions) {
          // If we have selected subreddits, post to each one individually
          if (selectedSubreddits.size > 0 && savedSubreddits) {
            console.log("Posting to", selectedSubreddits.size, "selected subreddits");
            
            const selectedSubredditsList = savedSubreddits.filter(sub => selectedSubreddits.has(sub.id));
            let successCount = 0;
            let failureCount = 0;
            
            for (const subreddit of selectedSubredditsList) {
              try {
                const subredditPostData = {
                  ...postData,
                  platforms: ["reddit"],
                  redditOptions: {
                    title: values.redditOptions.title,
                    subreddit: subreddit.subredditName,
                    ...(values.redditOptions.link && { link: values.redditOptions.link }),
                    ...(values.redditOptions.flair && { flair: values.redditOptions.flair }),
                  },
                };

                console.log(`Posting to r/${subreddit.subredditName}...`);
                const response = await apiRequest("/api/social/create-post", { method: "POST", body: subredditPostData });
                
                if (response.ok) {
                  const responseData = await response.json();
                  successCount++;
                  console.log(`✅ Posted to r/${subreddit.subredditName}`);
                } else {
                  failureCount++;
                  try {
                    const errorData = await response.json();
                    console.log(`❌ Failed to post to r/${subreddit.subredditName}:`, errorData);
                    
                    // Check for specific Reddit errors
                    if (errorData.message && errorData.message.includes('FLAIR_REQUIRED')) {
                      console.log(`r/${subreddit.subredditName} requires a flair`);
                    }
                  } catch (e) {
                    console.log(`❌ Failed to post to r/${subreddit.subredditName}: ${response.status}`);
                  }
                }
                
                // Add delay between posts to avoid rate limiting
                if (selectedSubredditsList.indexOf(subreddit) < selectedSubredditsList.length - 1) {
                  await new Promise(resolve => setTimeout(resolve, 2000));
                }
              } catch (error) {
                failureCount++;
                console.error(`Error posting to r/${subreddit.subredditName}:`, error);
              }
            }
            
            // Provide detailed feedback
            if (successCount > 0 && failureCount === 0) {
              toast({
                title: "Reddit Posting Complete",
                description: `Successfully posted to all ${successCount} selected subreddits`,
              });
            } else if (successCount > 0 && failureCount > 0) {
              toast({
                title: "Partial Success",
                description: `Posted to ${successCount} subreddits, ${failureCount} failed. Check console for details.`,
                variant: "destructive",
              });
            } else {
              toast({
                title: "Posting Failed",
                description: `Failed to post to all ${failureCount} subreddits. Check console for details.`,
                variant: "destructive",
              });
            }
            
            form.reset();
            setSelectedSubreddits(new Set());
            return; // Exit early, don't continue with regular posting
          }
          
          // Regular single subreddit posting
          postData.redditOptions = {
            title: values.redditOptions.title,
            subreddit: values.redditOptions.subreddit,
            ...(values.redditOptions.link && { link: values.redditOptions.link }),
            ...(values.redditOptions.flair && { flair: values.redditOptions.flair }),
          };
        }

        // Add schedule date if needed
        if (values.isScheduled && values.scheduledDateTime) {
          const localDate = new Date(values.scheduledDateTime);
          const utcDate = new Date(
            localDate.getTime() - localDate.getTimezoneOffset() * 60000,
          );
          postData.scheduleDate = utcDate.toISOString();
        }

        // Debug log final request
        console.log("Debug - Final API request:", {
          mediaUrls,
          thumbnail,
          postData: JSON.stringify(postData, null, 2),
        });

        // Make the API request
        const response = await apiRequest("/api/social/create-post", {
          method: "POST",
          body: postData,
        });
        if (!response.ok) {
          const errorText = await response.text();
          console.error("API Error Response:", errorText);
          throw new Error(`Failed to create post: ${errorText}`);
        }

        const result = await response.json();
        console.log("API Success Response:", result);
        return result;
      } catch (error: any) {
        console.error("Error in createPostMutation:", error);
        throw error;
      } finally {
        setIsScheduling(false);
        setIsPosting(false);
      }
    },
    onSuccess: (data: SuccessResponse) => {
      console.log("Success data:", data);

      // Show success dialog with confetti
      setSuccessData(data);
      setSuccessDialogOpen(true);

      toast({
        title: "Success",
        description: isScheduling
          ? "Post scheduled successfully!"
          : "Post created successfully!",
      });

      form.reset();
      setMediaPreviews([]);
      setThumbnailPreview(null);
      queryClient.invalidateQueries({ queryKey: ["/api/social/post-history"] });

      // Auto-close success dialog after 5 seconds
      setTimeout(() => {
        setSuccessDialogOpen(false);
        setSuccessData(null);
      }, 5000);
    },
    onError: (error: Error) => {
      console.error("Mutation error:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to create post",
        variant: "destructive",
      });
    },
  });

  // Form submission handlers
  const onSubmit = async (data: FormValues) => {
    console.log("Form submission triggered:", { data, selectedPostType });
    try {
      if (!data.content?.trim()) {
        toast({
          title: "Error",
          description: "Post content is required",
          variant: "destructive",
        });
        return;
      }

      // Additional validation for media requirements
      const mediaRequiredPlatforms = ['tiktok', 'youtube', 'instagram'];
      const hasMediaRequiredPlatform = data.platforms.some(p => mediaRequiredPlatforms.includes(p));
      
      if ((selectedPostType === "short-form" && hasMediaRequiredPlatform) || selectedPostType === "stories") {
        if (!data.media || data.media.length === 0) {
          toast({
            title: "Media Required",
            description: selectedPostType === "stories" 
              ? "Stories posts require media files"
              : "Short-form posts to TikTok, YouTube, and Instagram require media files",
            variant: "destructive",
          });
          return;
        }
      }

      // Special validation for YouTube Shorts
      if (
        selectedPostType === "short-form" &&
        data.platforms.includes("youtube")
      ) {
        const title = data.title?.trim();
        console.log("Debug - YouTube title validation:", { title, data });

        if (!title) {
          toast({
            title: "Error",
            description: "Title is required for YouTube Shorts",
            variant: "destructive",
          });
          return;
        }

        createPostMutation.mutate({
          ...data,
          title: title, // Ensure title is explicitly passed
          content: data.content.trim(),
          isScheduled: true,
        });
      } else {
        createPostMutation.mutate({
          ...data,
          content: data.content.trim(),
          isScheduled: true,
        });
      }
      // Form will be reset in onSuccess handler after successful submission
    } catch (error) {
      console.error("Schedule submission error:", error);
      toast({
        title: "Error",
        description:
          error instanceof Error ? error.message : "Failed to schedule post",
        variant: "destructive",
      });
    }
  };

  const handleUpload = async (data: FormValues) => {
    console.log("Upload triggered:", { data, selectedPostType });
    try {
      if (!data.content?.trim()) {
        toast({
          title: "Error",
          description: "Post content is required",
          variant: "destructive",
        });
        return;
      }

      // Special validation for YouTube Shorts
      if (
        selectedPostType === "short-form" &&
        data.platforms.includes("youtube")
      ) {
        const title = data.title?.trim();
        console.log("Debug - YouTube title validation:", { title, data });

        if (!title) {
          toast({
            title: "Error",
            description: "Title is required for YouTube Shorts",
            variant: "destructive",
          });
          return;
        }

        createPostMutation.mutate({
          ...data,
          title: title, // Ensure title is explicitly passed
          content: data.content.trim(),
          isScheduled: false,
        });
      } else {
        createPostMutation.mutate({
          ...data,
          content: data.content.trim(),
          isScheduled: false,
        });
      }
      // Form will be reset in onSuccess handler after successful submission
    } catch (error) {
      console.error("Upload submission error:", error);
      toast({
        title: "Error",
        description:
          error instanceof Error ? error.message : "Failed to upload post",
        variant: "destructive",
      });
    }
  };

  // Get connected platforms
  const connectedPlatforms = userAccounts?.connectedPlatforms || [];
  const selectedPlatforms = form.watch("platforms");
  const isFacebookSelected = selectedPlatforms.includes("facebook");
  const isTikTokSelected = selectedPlatforms.includes("tiktok");
  const isYouTubeSelected = selectedPlatforms.includes("youtube");
  const isInstagramSelected = selectedPlatforms.includes("instagram");
  const isLinkedInSelected = selectedPlatforms.includes("linkedin");

  // Handle adding a new thread entry
  const handleAddThread = () => {
    const currentContent = form.getValues("content");
    const updatedContent = currentContent ? `${currentContent}\n\n---\n\n` : "";

    // Update form value
    form.setValue("content", updatedContent, { shouldDirty: true });

    setThreadEntries([...threadEntries, ""]);
    setCurrentThreadIndex(threadEntries.length);

    // Position cursor after the horizontal line using requestAnimationFrame
    requestAnimationFrame(() => {
      if (textareaRef.current) {
        textareaRef.current.focus();
        // Use form.setValue() and a small delay for better cursor positioning
        setTimeout(() => {
          form.setValue("content", updatedContent);
          const selection = window.getSelection();
          if (selection) {
            const range = document.createRange();
            if (textareaRef.current?.lastChild) {
              range.selectNodeContents(textareaRef.current.lastChild);
              selection.removeAllRanges();
              selection.addRange(range);
            }
            if (textareaRef.current) {
              textareaRef.current.scrollTop = textareaRef.current.scrollHeight;
            }
          }
        }, 10);
      }
    });
  };

  // Get current thread entry character count
  const getCurrentThreadLength = () => {
    const content = form.getValues("content") || "";
    const entries = content.split("\n\n");
    return entries[entries.length - 1]?.length || 0;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[200px]">
        <Upload className="h-8 w-8 animate-spin text-border" />
      </div>
    );
  }

  if (!isPremium) {
    return (
      <div className="container mx-auto p-6">
        <Card>
          <CardHeader>
            <CardTitle>Core or Pro Feature</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center justify-center py-8 gap-4">
              <Upload className="h-12 w-12 text-muted-foreground" />
              <p className="text-lg font-medium text-center">
                Upload & Schedule features are available on Core and Pro plans
              </p>
              <p className="text-sm text-muted-foreground text-center max-w-md">
                Upgrade to our Core or Pro plan to schedule and manage your
                social media posts.
              </p>
              <Button onClick={() => navigate("/home#pricing")}>
                Upgrade Now
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-4 max-w-7xl space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-4 gap-2">
        <h1 className="text-xl font-bold">Upload & Schedule Posts</h1>
        <div className="text-sm text-muted-foreground flex flex-col md:flex-row md:items-center gap-2">
          <div className="flex flex-col">
            <p className="text-[#1bf7da] font-medium">
              Upload limits: 100MB (Production Compatible)
            </p>
            <p className="text-xs text-muted-foreground">
              Files upload directly to Ayrshare cloud storage
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4" />
            Current UTC Time:{" "}
            {format(
              new Date(
                new Date().getTime() + new Date().getTimezoneOffset() * 60000,
              ),
              "MMM d, yyyy h:mm aa 'UTC'",
            )}
          </div>
        </div>
      </div>

      {/* Connected Social Accounts Section */}
      <Card className="mb-4 bg-transparent backdrop-blur-sm border-white/10">
        <CardHeader className="py-2">
          <CardTitle className="text-base">Select Platforms for Post</CardTitle>
        </CardHeader>
        <CardContent className="py-2">
          {connectedPlatforms && connectedPlatforms.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
              {connectedPlatforms
                .filter(
                  (account) => {
                    // For Threads, show both Twitter and Threads platforms
                    if (selectedPostType === "text") {
                      return ["twitter", "threads"].includes(account.platform.toLowerCase());
                    }
                    // For Stories, only show Instagram and Facebook
                    if (selectedPostType === "stories") {
                      return ["instagram", "facebook"].includes(account.platform.toLowerCase());
                    }
                    // For other post types, show all platforms
                    return true;
                  }
                )
                .map((account) => {
                  const IconComponent =
                    platformIcons[account.platform.toLowerCase()];
                  const isSelected = selectedPlatforms.includes(
                    account.platform,
                  );

                  return (
                    <Card
                      key={account.platform}
                      className={cn(
                        "transition-all duration-200 cursor-pointer hover:shadow-md bg-transparent backdrop-blur-sm border-white/10",
                        isSelected
                          ? "border-amber-500 bg-amber-50/10 ring-1 ring-amber-500/20"
                          : "hover:border-amber-200",
                      )}
                      onClick={() => {
                        const currentPlatforms = form.getValues("platforms");
                        if (isSelected) {
                          form.setValue(
                            "platforms",
                            currentPlatforms.filter(
                              (p) => p !== account.platform,
                            ),
                          );
                        } else {
                          form.setValue("platforms", [
                            ...currentPlatforms,
                            account.platform,
                          ]);
                        }
                      }}
                    >
                      <CardContent className="p-2">
                        <div className="flex items-center space-x-2">
                          {account.userImage ? (
                            <img
                              src={account.userImage}
                              alt={`${account.displayName}'s profile`}
                              className="w-6 h-6 rounded-full object-cover"
                            />
                          ) : (
                            IconComponent && (
                              <div className="flex-shrink-0">
                                <IconComponent
                                  className={cn(
                                    "w-5 h-5",
                                    isSelected
                                      ? "text-amber-500"
                                      : "text-muted-foreground",
                                  )}
                                />
                              </div>
                            )
                          )}
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-medium text-foreground truncate">
                              {account.displayName}
                            </p>
                            <p className="text-[10px] text-muted-foreground capitalize truncate">
                              {account.platform}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
            </div>
          ) : (
            <div className="text-center py-2">
              <p className="text-muted-foreground mb-2">
                No social accounts connected
              </p>
              <Button onClick={() => navigate("/connect-socials")} size="sm">
                Connect Social Accounts
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Media requirement warning for short-form posts */}
      {selectedPostType === "short-form" && form.watch("platforms")?.some(p => ['tiktok', 'youtube', 'instagram'].includes(p)) && (
        <div className="bg-orange-50 dark:bg-orange-950 border border-orange-200 dark:border-orange-800 rounded-lg p-4">
          <div className="flex items-start space-x-3">
            <AlertCircle className="h-5 w-5 text-orange-600 dark:text-orange-400 mt-0.5 flex-shrink-0" />
            <div>
              <h3 className="text-sm font-medium text-orange-900 dark:text-orange-100">
                Media Required
              </h3>
              <p className="text-sm text-orange-700 dark:text-orange-300 mt-1">
                Short-form posts to TikTok, YouTube, and Instagram require video or image files. Please upload media before posting.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Create Post Form */}
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <Card className="bg-transparent backdrop-blur-sm border-white/10">
            <CardHeader className="pb-4">
              <div className="flex flex-col space-y-2 md:flex-row md:items-center md:justify-between md:space-y-0">
                <CardTitle className="text-xl font-bold flex items-center gap-2">
                  <Upload className="h-5 w-5" />
                  Create New Post
                </CardTitle>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant={
                      selectedPostType === "short-form" ? "default" : "outline"
                    }
                    size="sm"
                    onClick={() => setSelectedPostType("short-form")}
                    type="button"
                    className="flex items-center gap-2"
                  >
                    <ImageIcon className="h-4 w-4" />
                    Short form video
                  </Button>
                  <Button
                    variant={
                      selectedPostType === "long-form" ? "default" : "outline"
                    }
                    size="sm"
                    onClick={() => setSelectedPostType("long-form")}
                    type="button"
                    className="flex items-center gap-2"
                  >
                    <Video className="h-4 w-4" />
                    Long form video
                  </Button>
                  <Button
                    variant={
                      selectedPostType === "text" ? "default" : "outline"
                    }
                    size="sm"
                    onClick={() => setSelectedPostType("text")}
                    type="button"
                    className="flex items-center gap-2"
                  >
                    <FileText className="h-4 w-4" />
                    Threads
                  </Button>
                  <Button
                    variant={
                      selectedPostType === "stories" ? "default" : "outline"
                    }
                    size="sm"
                    onClick={() => setSelectedPostType("stories")}
                    type="button"
                    className="flex items-center gap-2"
                  >
                    <Clock className="h-4 w-4" />
                    Stories
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  {/* YouTube Title Field - Show when YouTube is selected */}
                  {isYouTubeSelected && selectedPostType === "short-form" && (
                    <FormField
                      control={form.control}
                      name="title"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Title (Required for YouTube)</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Enter video title(max 100 characters)"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                          <p className="text-sm text-muted-foreground">
                            Your video title will appear on YouTube (required
                            for Shorts)
                          </p>
                        </FormItem>
                      )}
                    />
                  )}
                  {selectedPostType === "long-form" && (
                    <FormField
                      control={form.control}
                      name="title"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Title</FormLabel>
                          <FormControl>
                            <Input placeholder="Enter video title" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}
                  {/* Content field available for all post types including Stories */}
                    <FormField
                      control={form.control}
                      name="content"
                      render={({ field }) => (
                        <FormItem>
                          <div className="flex items-center justify-between">
                            <FormLabel>Post Content</FormLabel>
                            {selectedPostType === "text" && (
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={handleAddThread}
                                className="flex items-center gap-2"
                              >
                                <Plus className="h-4 w-4" />
                                Add Thread
                              </Button>
                            )}
                          </div>
                          <FormControl>
                            <div className="relative">
                              <Textarea
                                ref={textareaRef}
                                placeholder={
                                  selectedPostType === "text"
                                    ? "What's your thread about?"
                                    : "What's on your mind?"
                                }
                                className="minh-[100px] pr-16"
                                {...field}
                              />
                              {selectedPostType === "text" && (
                                <div className="absolute bottom-2 right-2 text-xs text-muted-foreground">
                                  {getCurrentThreadLength()}/280
                                </div>
                              )}
                            </div>
                          </FormControl>
                          <FormMessage />

                          {/* Thread Media Upload UI */}
                          {selectedPostType === "text" &&
                            threadEntries.map((_, index) => (
                              <div key={index} className="mt-4 space-y-2">
                              <div className="flex items-center justify-between">
                                <p className="text-sm font-medium">
                                  Tweet {index + 1} Media
                                </p>
                                <Input
                                  type="file"
                                  id={`thread-media-${index}`}
                                  accept="image/*, video/*"
                                  multiple
                                  onChange={(e) =>
                                    handleThreadMediaUpload(e, index)
                                  }
                                  className="hidden"
                                />
                                <label
                                  htmlFor={`thread-media-${index}`}
                                  className="px-3 py-1 text-sm bg-secondary hover:bg-secondary/80 rounded cursor-pointer"
                                >
                                  Add Media (max 4)
                                </label>
                              </div>
                              {/* Media Previews Grid - Vertical Format for Threads */}
                              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                                {mediaPreviews
                                  .filter(
                                    (preview) => preview.threadIndex === index,
                                  )
                                  .map((preview, previewIndex) => (
                                    <div
                                      key={`${index}-${previewIndex}`}
                                      className="relative group aspect-[9/16] max-w-20"
                                    >
                                      {preview.type.startsWith("image/") ? (
                                        <img
                                          src={preview.url}
                                          alt={`Tweet ${index + 1} media ${previewIndex + 1}`}
                                          className="w-full h-full object-cover rounded"
                                        />
                                      ) : (
                                        <video
                                          src={preview.url}
                                          className="w-full h-full object-cover rounded"
                                        />
                                      )}
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleRemoveThreadMedia(
                                            mediaPreviews.findIndex(
                                              (p) => p.url === preview.url,
                                            ),
                                          )
                                        }
                                        className="absolute top-1 right-1 p-1 bg-background/80 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                      >
                                        <X className="h-4 w-4" />
                                      </button>
                                    </div>
                                  ))}
                              </div>
                            </div>
                          ))}
                        </FormItem>
                      )}
                    />

                  {/* Stories explanation when Stories mode is selected */}
                  {selectedPostType === "stories" && (
                    <div className="bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                      <div className="flex items-start space-x-3">
                        <Clock className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
                        <div>
                          <h3 className="text-sm font-medium text-blue-900 dark:text-blue-100">
                            Stories Mode
                          </h3>
                          <p className="text-sm text-blue-700 dark:text-blue-300 mt-1">
                            Stories only require media content. Text cannot be added to Stories posts - upload images or videos only.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                  {selectedPostType === "long-form" && (
                    <FormField
                      control={form.control}
                      name="thumbnail"
                      render={({ field: { value, onChange, ...field } }) => (
                        <FormItem>
                          <FormLabel>Thumbnail (1280 x 720)</FormLabel>
                          <FormControl>
                            <div className="space-y-4">
                              <div className="border-2 border-dashed rounded-lg p-6 hover:border-primary cursor-pointer transition-colors">
                                <Input
                                  type="file"
                                  className="hidden"
                                  id="thumbnail-upload"
                                  onChange={async (e) => {
                                    const files = e.target.files;
                                    if (files && files.length > 0) {
                                      try {
                                        const processed = await processImageTo9x16(files[0]);
                                        onChange(processed);
                                        if (thumbnailPreview) {
                                          URL.revokeObjectURL(thumbnailPreview.url);
                                        }
                                        setThumbnailPreview({
                                          url: URL.createObjectURL(processed),
                                          type: processed.type,
                                        });
                                      } catch (err) {
                                        toast({
                                          title: "Error",
                                          description: "Failed to process cover image to 9:16 ratio",
                                          variant: "destructive",
                                        });
                                      }
                                    }
                                  }}
                                  accept="image/*"
                                  {...field}
                                />
                                {!thumbnailPreview ? (
                                  <label
                                    htmlFor="thumbnail-upload"
                                    className="flex flex-col items-center justify-center space-y-4 text-center cursor-pointer"
                                  >
                                    <ImageIcon className="h-12 w-12 text-muted-foreground" />
                                    <div>
                                      <p className="text-lg font-medium">
                                        Upload Thumbnail
                                      </p>
                                      <p className="text-sm text-muted-foreground">
                                        Upload a 1280x720 thumbnail image for
                                        your video
                                      </p>
                                    </div>
                                  </label>
                                ) : (
                                  <div className="relative group">
                                    <img
                                      src={thumbnailPreview.url}
                                      alt="Thumbnail preview"
                                      className="rounded-lg object-cover w-full aspect-video"
                                    />
                                    <button
                                      type="button"
                                      onClick={() => {
                                        URL.revokeObjectURL(
                                          thumbnailPreview.url,
                                        );
                                        setThumbnailPreview(null);
                                        onChange(undefined);
                                      }}
                                      className="absolute top-2 right-2 bg-destructive text-destructive-foreground p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                    >
                                      <X className="h-4 w-4" />
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                          </FormControl>
                          <p className="text-sm text-muted-foreground">
                            Only PNG or JPG files are accepted. Image must be
                            exactly 1280x720 pixels.
                          </p>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}
                  <FormField
                    control={form.control}
                    name="media"
                    render={({ field: { onChange, value, ...field } }) => (
                      <FormItem>
                        <FormLabel>
                          {selectedPostType === "long-form" ? "Video" : "Media"}
                        </FormLabel>
                        <FormControl>
                          <div className="space-y-4">
                            <div className="border-2 border-dashed rounded-lg p-6 hover:border-primary cursor-pointer transition-colors">
                              <Input
                                type="file"
                                multiple
                                className="hidden"
                                id="media-upload"
                                onChange={(e) => {
                                  const files = e.target.files;
                                  if (files) {
                                    onChange(files);
                                    const previewUrls = Array.from(files).map(
                                      (file) => ({
                                        url: URL.createObjectURL(file),
                                        type: file.type,
                                      }),
                                    );
                                    setMediaPreviews(previewUrls);
                                  }
                                }}
                                accept="video/*,image/*"
                                {...field}
                                disabled={isUploading}
                              />
                              {!mediaPreviews.length ? (
                                <label
                                  htmlFor="media-upload"
                                  className="flex flex-col items-center justify-center space-y-4 text-center cursor-pointer"
                                >
                                  <Upload className="h-12 w-12 text-muted-foreground" />
                                  <div>
                                    <p className="text-lg font-medium">
                                      Upload Media
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                      mp4 for videos, JPG, PNG, or WEBP for images
                                    </p>
                                  </div>
                                </label>
                              ) : (
                                <div className="flex justify-center">
                                  {mediaPreviews.map((preview, index) => (
                                    <div
                                      key={index}
                                      className={cn(
                                        "relative group",
                                        selectedPostType === "short-form" || selectedPostType === "stories"
                                          ? "aspect-[9/16] w-40"
                                          : "aspect-video max-w-xs",
                                      )}
                                    >
                                      {preview.type.startsWith("video/") ? (
                                        <video
                                          src={preview.url}
                                          className="rounded-lg w-full h-full object-cover"
                                          controls
                                          playsInline
                                        />
                                      ) : (
                                        <img
                                          src={preview.url}
                                          alt={`Preview ${index + 1}`}
                                          className="rounded-lg w-full h-full object-cover"
                                        />
                                      )}
                                      <button
                                        type="button"
                                        onClick={() => {
                                          URL.revokeObjectURL(preview.url);
                                          const newPreviews = [
                                            ...mediaPreviews,
                                          ];
                                          newPreviews.splice(index, 1);
                                          setMediaPreviews(newPreviews);
                                          const currentFiles = Array.from(
                                            form.getValues("media") || [],
                                          );
                                          currentFiles.splice(index, 1);
                                          const dt = new DataTransfer();
                                          currentFiles.forEach((file) =>
                                            dt.items.add(file),
                                          );
                                          form.setValue("media", dt.files);
                                        }}
                                        className="absolute top-2 right-2 bg-destructive text-destructive-foreground p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                      >
                                        <X className="h-4 w-4" />
                                      </button>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        </FormControl>

                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <div className="space-y-3">
                  <FormField
                    control={form.control}
                    name="scheduledDateTime"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>Schedule Post For</FormLabel>
                        <FormControl>
                          <Input
                            type="datetime-local"
                            className="w-[300px]"
                            {...field}
                            min={format(utcNow, "yyyy-MM-dd'T'HH:mm")}
                            value={field.value || defaultScheduleTime}
                          />
                        </FormControl>
                        <div className="text-sm text-muted-foreground space-y-2">
                          <p>
                            All times are in UTC (Coordinated Universal Time)
                          </p>

                          <p>
                            When UTC shows {format(utcNow, "h:mm aa")} your
                            local time is {format(now, "h:mm aa")}
                          </p>
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  {/* Platform Limitations Info */}
                  {(isFacebookSelected ||
                    isInstagramSelected ||
                    isLinkedInSelected ||
                    isTikTokSelected ||
                    isYouTubeSelected ||
                    selectedPlatforms.includes("twitter")) && (
                    <div className="mt-2 grid grid-cols-2 md:grid-cols-3 gap-2">
                      {isFacebookSelected && (
                        <div className="p-3 border rounded-lg bg-blue-50/10">
                          <div className="flex items-start space-x-2">
                            <SiFacebook className="h-4 w-4 text-[#1877F2] flex-shrink-0 mt-0.5" />
                            <div className="space-y-1 flex-1">
                              <p className="text-xs font-medium">
                                {selectedPostType === "short-form"
                                  ? "Facebook Reels Requirements:"
                                  : "Facebook Video Requirements:"}
                              </p>
                              <ul className="text-xs text-muted-foreground list-disc pl-3 space-y-0.5">
                                {selectedPostType === "short-form" ? (
                                  <>
                                    <li>Video files up to 100MB in size</li>
                                    <li>Maximum duration of 60 seconds</li>
                                  </>
                                ) : (
                                  <>
                                    <li>Video files up to 100MB in size</li>
                                    <li>Maximum duration of 4 hours</li>
                                  </>
                                )}
                              </ul>
                            </div>
                          </div>
                        </div>
                      )}
                      {selectedPlatforms.includes("twitter") && (
                        <div className="p-3 border rounded-lg bg-blue-50/10">
                          <div className="flex items-start space-x-2">
                            <SiX className="h-4 w-4 text-foreground flex-shrink-0 mt-0.5" />
                            <div className="space-y-1 flex-1">
                              <p className="text-xs font-medium">
                                Twitter/X Requirements:
                              </p>
                              <ul className="text-xs text-muted-foreground list-disc pl-3 space-y-0.5">
                                <li>Maximum video duration of 2 minutes and 20 seconds (140 seconds)</li>
                                <li>Video files up to 100MB in size (platform limit: 2GB)</li>
                              </ul>
                            </div>
                          </div>
                        </div>
                      )}
                      {selectedPlatforms.includes("threads") && (
                        <div className="p-3 border rounded-lg bg-purple-50/10">
                          <div className="flex items-start space-x-2">
                            <FileText className="h-4 w-4 text-foreground flex-shrink-0 mt-0.5" />
                            <div className="space-y-1 flex-1">
                              <p className="text-xs font-medium">
                                Threads Requirements:
                              </p>
                              <ul className="text-xs text-muted-foreground list-disc pl-3 space-y-0.5">
                                <li>Maximum 500 characters per post</li>
                                <li>Only 1 hashtag allowed per post</li>
                                <li>Up to 20 images/videos in carousel</li>
                                <li>250 API posts limit per 24 hours</li>
                              </ul>
                            </div>
                          </div>
                        </div>
                      )}
                      {isInstagramSelected && (
                        <div className="p-3 border rounded-lg bg-blue-50/10">
                          <div className="flex items-start space-x-2">
                            <SiInstagram className="h-4 w-4 text-[#E4405F] flex-shrink-0 mt-0.5" />
                            <div className="space-y-1 flex-1">
                              <p className="text-xs font-medium">
                                Instagram Requirements:
                              </p>
                              <ul className="text-xs text-muted-foreground list-disc pl-3 space-y-0.5">
                                <li>Video files up to 100MB in size (platform limit: 1GB)</li>
                                <li>Maximum duration of 15 minutes</li>
                              </ul>
                            </div>
                          </div>
                        </div>
                      )}
                      {isLinkedInSelected && (
                        <div className="p-3 border rounded-lg bg-blue-50/10">
                          <div className="flex items-start space-x-2">
                            <SiLinkedin className="h-4 w-4 text-[#0A66C2] flex-shrink-0 mt-0.5" />
                            <div className="space-y-1 flex-1">
                              <p className="text-xs font-medium">
                                LinkedIn Video Requirements:
                              </p>
                              <ul className="text-xs text-muted-foreground list-disc pl-3 space-y-0.5">
                                <li>Video files up to 100MB in size (platform limit: 200MB)</li>
                                <li>Maximum duration of 15 minutes</li>
                              </ul>
                            </div>
                          </div>
                        </div>
                      )}
                      {isTikTokSelected && (
                        <div className="p-3 border rounded-lg bg-blue-50/10">
                          <div className="flex items-start space-x-2">
                            <SiTiktok className="h-4 w-4 text-foreground flex-shrink-0 mt-0.5" />
                            <div className="space-y-1 flex-1">
                              <p className="text-xs font-medium">
                                TikTok Requirements:
                              </p>
                              <ul className="text-xs text-muted-foreground list-disc pl-3 space-y-0.5">
                                <li>Video files up to 100MB in size (platform limit: 1GB)</li>
                                <li>Maximum duration of 10 minutes</li>
                                <li>Video aspect ratio: 9:16 or 16:9</li>
                              </ul>
                            </div>
                          </div>
                        </div>
                      )}
                      {isYouTubeSelected && (
                        <div className="p-3 border rounded-lg bg-blue-50/10">
                          <div className="flex items-start space-x-2">
                            <SiYoutube className="h-4 w-4 text-[#FF0000] flex-shrink-0 mt-0.5" />
                            <div className="space-y-1 flex-1">
                              <p className="text-xs font-medium">
                                {selectedPostType === "short-form"
                                  ? "YouTube Shorts Requirements:"
                                  : "YouTube Video Requirements:"}
                              </p>
                              <ul className="text-xs text-muted-foreground list-disc pl-3 space-y-0.5">
                                {selectedPostType === "short-form" ? (
                                  <>
                                    <li>Maximum duration of 60 seconds</li>
                                    <li>Video aspect ratio: 9:16 (vertical)</li>
                                  </>
                                ) : (
                                  <>
                                    <li>Video files up to 100MB in size (platform limit: 2GB)</li>
                                  </>
                                )}
                              </ul>
                            </div>
                          </div>
                        </div>
                      )}
                      {/* Stories Requirements */}
                      {selectedPostType === "stories" && (
                        <>
                          {isInstagramSelected && (
                            <div className="p-3 border rounded-lg bg-pink-50/10">
                              <div className="flex items-start space-x-2">
                                <SiInstagram className="h-4 w-4 text-[#E4405F] flex-shrink-0 mt-0.5" />
                                <div className="space-y-1 flex-1">
                                  <p className="text-xs font-medium">
                                    Instagram Stories Requirements:
                                  </p>
                                  <ul className="text-xs text-muted-foreground list-disc pl-3 space-y-0.5">
                                    <li>Single image or video only</li>
                                    <li>Stories disappear after 24 hours</li>
                                    <li>Post text will be ignored (Instagram limitation)</li>
                                    <li>Business accounts only (not Creator accounts)</li>
                                  </ul>
                                </div>
                              </div>
                            </div>
                          )}
                          {isFacebookSelected && (
                            <div className="p-3 border rounded-lg bg-blue-50/10">
                              <div className="flex items-start space-x-2">
                                <SiFacebook className="h-4 w-4 text-[#1877F2] flex-shrink-0 mt-0.5" />
                                <div className="space-y-1 flex-1">
                                  <p className="text-xs font-medium">
                                    Facebook Stories Requirements:
                                  </p>
                                  <ul className="text-xs text-muted-foreground list-disc pl-3 space-y-0.5">
                                    <li>Photo or video for Facebook Pages</li>
                                    <li>Post text will be ignored (Facebook limitation)</li>
                                    <li>Maximum video duration: 60 seconds</li>
                                    <li>Media cannot be reused from previous posts</li>
                                  </ul>
                                </div>
                              </div>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  )}
                  {isInstagramSelected &&
                    selectedPostType === "short-form" &&
                    mediaPreviews.some((preview) =>
                      preview.type.startsWith("video/"),
                    ) && (
                      <div className="space-y-3 border rounded-lg p-3 bg-secondary/50 mt-3">
                        <div className="flex items-center gap-2">
                          <SiInstagram className="h-4 w-4 text-[#E4405F]" />
                          <h3 className="text-sm font-semibold">
                            Instagram Reels Options
                          </h3>
                        </div>
                        <div className="space-y-4">
                          <FormField
                            control={form.control}
                            name="instagramOptions.shareReelsFeed"
                            render={({ field }) => (
                              <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                                <div className="space-y-0.5">
                                  <FormLabel>Share to Feed</FormLabel>
                                  <div className="text-sm text-muted-foreground">
                                    Your Reel will also appear in your main
                                    Instagram feed
                                  </div>
                                </div>
                                <FormControl>
                                  <Checkbox
                                    checked={field.value}
                                    onCheckedChange={field.onChange}
                                  />
                                </FormControl>
                              </FormItem>
                            )}
                          />
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="aspect-[9/16] relative">
                              <div className="absolute inset-0">
                                {mediaPreviews[0] && (
                                  <video
                                    src={mediaPreviews[0].url}
                                    className="rounded-lg w-full h-full object-cover"
                                    controls
                                    playsInline
                                  />
                                )}
                              </div>
                              <div className="absolute top-2 left-2">
                                <p className="text-sm font-medium bg-black/50 text-white px-2 py-1 rounded">
                                  Video Preview
                                </p>
                              </div>
                            </div>
                            <FormField
                              control={form.control}
                              name="thumbnail"
                              render={({
                                field: { onChange, value, ...field },
                              }) => (
                                <FormItem>
                                  <div className="aspect-[9/16] relative">
                                    <div className="absolute inset-0">
                                      <Input
                                        type="file"
                                        className="hidden"
                                        id="thumbnail-upload"
                                        onChange={async (e) => {
                                          const files = e.target.files;
                                          if (files && files.length > 0) {
                                            try {
                                              const processed = await processImageTo9x16(files[0]);
                                              onChange(processed);
                                              if (thumbnailPreview) {
                                                URL.revokeObjectURL(thumbnailPreview.url);
                                              }
                                              setThumbnailPreview({
                                                url: URL.createObjectURL(processed),
                                                type: processed.type,
                                              });
                                            } catch (err) {
                                              toast({
                                                title: "Error",
                                                description: "Failed to process cover image to 9:16 ratio",
                                                variant: "destructive",
                                              });
                                            }
                                          }
                                        }}
                                        accept="image/*"
                                        {...field}
                                        disabled={isUploading}
                                      />
                                      {!thumbnailPreview ? (
                                        <label
                                          htmlFor="thumbnail-upload"
                                          className="flex flex-col items-center justify-center h-full space-y-4 text-center cursor-pointer border-2 border-dashed rounded-lg hover:border-primary transition-colors"
                                        >
                                          <ImageIcon className="h-12 w-12 text-muted-foreground" />
                                          <div>
                                            <p className="text-sm font-medium">
                                              Upload Cover Image
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                              9:16 portrait ratio required
                                            </p>
                                          </div>
                                        </label>
                                      ) : (
                                        <div className="relative group h-full">
                                          <img
                                            src={thumbnailPreview.url}
                                            alt="Cover preview"
                                            className="rounded-lg object-cover w-full h-full"
                                          />
                                          <button
                                            type="button"
                                            onClick={() => {
                                              URL.revokeObjectURL(thumbnailPreview.url);
                                              setThumbnailPreview(null);
                                              onChange(undefined);
                                            }}
                                            className="absolute top-2 right-2 bg-destructive text-destructive-foreground p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                          >
                                            <X className="h-4 w-4" />
                                          </button>
                                        </div>
                                      )}
                                    </div>
                                    <div className="absolute top-2 left-2">
                                      <p className="text-sm font-medium bg-black/50 text-white px-2 py-1 rounded">
                                        Cover Image
                                      </p>
                                    </div>
                                  </div>
                                </FormItem>
                              )}
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  {/* Reddit Options */}
                  {selectedPlatforms.includes("reddit") && (
                    <div className="space-y-3 border rounded-lg p-3 bg-secondary/50 mt-3">
                      <div className="flex items-center gap-2">
                        <SiReddit className="h-4 w-4 text-[#FF4500]" />
                        <h3 className="text-sm font-semibold">
                          Reddit Post Options
                        </h3>
                      </div>
                      <div className="space-y-4">
                        <FormField
                          control={form.control}
                          name="redditOptions.title"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Reddit Title *</FormLabel>
                              <FormControl>
                                <Input
                                  placeholder="Enter post title for Reddit (required)"
                                  {...field}
                                  maxLength={300}
                                />
                              </FormControl>
                              <div className="text-xs text-muted-foreground">
                                {field.value?.length || 0}/300 characters
                              </div>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="redditOptions.subreddit"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Subreddit *</FormLabel>
                              <FormControl>
                                <div className="space-y-3">
                                  <Input
                                    placeholder="e.g., test, AskReddit (without r/)"
                                    {...field}
                                    maxLength={21}
                                  />
                                  
                                  {/* Saved Subreddits Section */}
                                  <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                      <span className="text-sm font-medium">Saved Subreddits</span>
                                      <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() => {
                                          const subredditName = prompt("Enter subreddit name (without r/):");
                                          if (subredditName && subredditName.trim()) {
                                            addSubredditMutation.mutate({
                                              subredditName: subredditName.trim(),
                                            });
                                          }
                                        }}
                                        className="h-7 px-2 text-xs"
                                        disabled={addSubredditMutation.isPending}
                                      >
                                        <Plus className="h-3 w-3 mr-1" />
                                        Add
                                      </Button>
                                    </div>
                                    
                                    {savedSubreddits && savedSubreddits.length > 0 ? (
                                      <div className="flex flex-wrap gap-2">
                                        {savedSubreddits.map((subreddit) => (
                                          <div
                                            key={subreddit.id}
                                            className="flex items-center gap-1 bg-transparent backdrop-blur-sm border border-white/10 px-2 py-1 rounded-md text-sm group hover:bg-white/5 transition-colors"
                                          >
                                            <button
                                              type="button"
                                              onClick={() => {
                                                field.onChange(subreddit.subredditName);
                                              }}
                                              className="text-left hover:text-primary transition-colors"
                                            >
                                              r/{subreddit.subredditName}
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() => {
                                                if (confirm(`Remove r/${subreddit.subredditName} from saved subreddits?`)) {
                                                  deleteSubredditMutation.mutate(subreddit.id);
                                                }
                                              }}
                                              className="text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-all"
                                              disabled={deleteSubredditMutation.isPending}
                                            >
                                              <X className="h-3 w-3" />
                                            </button>
                                          </div>
                                        ))}
                                      </div>
                                    ) : (
                                      <p className="text-xs text-muted-foreground italic">
                                        No saved subreddits. Click "Add" to save frequently used subreddits.
                                      </p>
                                    )}
                                  </div>
                                </div>
                              </FormControl>
                              <div className="text-xs text-muted-foreground">
                                Do not include "r/" prefix. Use "test" for testing.
                              </div>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="redditOptions.link"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Link (Optional)</FormLabel>
                              <FormControl>
                                <Input
                                  placeholder="https://example.com (optional)"
                                  {...field}
                                  type="url"
                                />
                              </FormControl>
                              <div className="text-xs text-muted-foreground">
                                If provided, will post as a link instead of text
                              </div>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="redditOptions.flair"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Flair (Optional)</FormLabel>
                              <FormControl>
                                <Input
                                  placeholder="e.g., Discussion, Question, News"
                                  {...field}
                                  maxLength={64}
                                />
                              </FormControl>
                              <div className="text-xs text-muted-foreground">
                                Flair text for the post (subreddit-specific)
                              </div>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      
                      {/* Select Saved Subreddits Section */}
                      {savedSubreddits && savedSubreddits.length > 0 && (
                        <div className="mt-4 p-3 bg-[#1bf7da]/10 dark:bg-[#1bf7da]/20 rounded-lg border border-[#1bf7da]/30 dark:border-[#1bf7da]/50">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <div className="h-2 w-2 bg-[#1bf7da] rounded-full"></div>
                              <span className="text-sm font-medium text-[#1bf7da] dark:text-[#1bf7da]">
                                Select Saved Subreddits
                              </span>
                            </div>
                            <span className="text-xs text-[#1bf7da]/80 dark:text-[#1bf7da]/80">
                              {savedSubreddits.length} saved
                            </span>
                          </div>
                          <p className="text-xs text-[#1bf7da]/80 dark:text-[#1bf7da]/80 mb-3">
                            Choose which subreddits to post to. Each selected subreddit will be posted individually when you click "Upload Post".
                          </p>
                          <div className="space-y-2 max-h-32 overflow-y-auto">
                            {savedSubreddits.map((subreddit) => (
                              <label
                                key={subreddit.id}
                                className="flex items-center space-x-2 cursor-pointer hover:bg-[#1bf7da]/20 dark:hover:bg-[#1bf7da]/30 p-1 rounded"
                              >
                                <input
                                  type="checkbox"
                                  checked={selectedSubreddits.has(subreddit.id)}
                                  onChange={(e) => {
                                    const newSelected = new Set(selectedSubreddits);
                                    if (e.target.checked) {
                                      newSelected.add(subreddit.id);
                                    } else {
                                      newSelected.delete(subreddit.id);
                                    }
                                    setSelectedSubreddits(newSelected);
                                  }}
                                  className="rounded border-[#1bf7da]/50 text-[#1bf7da] focus:ring-[#1bf7da]"
                                />
                                <span className="text-sm text-[#1bf7da] dark:text-[#1bf7da]">
                                  r/{subreddit.subredditName}
                                </span>
                                {subreddit.description && (
                                  <span className="text-xs text-[#1bf7da]/80 dark:text-[#1bf7da]/80 truncate">
                                    - {subreddit.description}
                                  </span>
                                )}
                              </label>
                            ))}
                          </div>
                          {selectedSubreddits.size > 0 && (
                            <p className="text-xs text-[#1bf7da]/80 dark:text-[#1bf7da]/80 mt-2">
                              {selectedSubreddits.size} subreddit(s) selected for posting
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
              <div className="mt-6 flex justify-end gap-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => form.reset()}
                  disabled={isPosting || isScheduling}
                >
                  Reset
                </Button>
                <Button
                  type="button"
                  onClick={() => handleUpload(form.getValues())}
                  disabled={
                    isPosting || isScheduling || form.formState.isSubmitting
                  }
                  className="bg-[#1bf7da] text-black hover:bg-[#17e0c7] shadow-[0_0_20px_rgba(27,247,218,0.5)]"
                >
                  {isPosting ? (
                    <>
                      <Upload className="mr-2 h-4 w-4 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="mr-2 h-4 w-4" />
                      Upload Post
                    </>
                  )}
                </Button>
                <Button
                  type="button"
                  onClick={() => onSubmit(form.getValues())}
                  disabled={
                    isPosting || isScheduling || form.formState.isSubmitting
                  }
                  className="bg-[#1bf7da] text-black hover:bg-[#17e0c7] shadow-[0_0_20px_rgba(27,247,218,0.5)]"
                >
                  {isScheduling ? (
                    <>
                      <Clock className="mr-2 h-4 w-4 animate-spin" />
                      Scheduling...
                    </>
                  ) : (
                    <>
                      <Clock className="mr-2 h-4 w-4" />
                      Schedule Post
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </form>
      </Form>

      {/* Add Success Dialog */}
      <Dialog open={successDialogOpen} onOpenChange={setSuccessDialogOpen}>
        <DialogContent className="sm:max-w-md bg-amber-50 dark:bg-amber-950/90 border-amber-200 dark:border-amber-800 border shadow-lg">
          <div className="flex flex-col items-center justify-center space-y-6 p-6">
            <Confetti />
            <div className="bg-amber-100 dark:bg-amber-900/50 rounded-full p-4">
              <CheckCircle className="h-10 w-10 text-amber-600 dark:text-amber-400" />
            </div>
            <h2 className="text-2xl font-semibold text-center text-amber-950 dark:text:amber-50">
              {isScheduling ? "✨ Post Scheduled!" : "🎉 Post Created!"}
            </h2>
            {successData && (
              <div className="w-full space-y-4">
                {successData.posts.map((post, index) => (
                  <div
                    key={index}
                    className="space-y-3 bg-white/80 dark:bg-amber-900/20 rounded-lg p-4 border border-amber-200 dark:border-amber-800"
                  >
                    <p className="text-sm text-center font-medium text-amber-900 dark:text-amber-100">
                      {post.status === "scheduled" ? (
                        <>
                          Scheduled for{" "}
                          {format(
                            new Date(post.scheduleDate || ""),
                            "MMM d, yyyy 'at' h:mm aa",
                          )}
                        </>
                      ) : (
                        "Posted successfully"
                      )}
                    </p>
                    <div className="divide-y divide-amber-200 dark:divide-amber-800">
                      {post.postIds?.map((postId, postIndex) => (
                        <div
                          key={postIndex}
                          className="flex items-center justify-center gap-3 py-2 group hover:bg-amber-100/50 dark:hover:bg-amber-900/50 rounded-lg transition-colors"
                        >
                          {platformIcons[postId.platform.toLowerCase()] && (
                            <div className="text-amber-600 dark:text-amber-400">
                              {React.createElement(
                                platformIcons[postId.platform.toLowerCase()],
                                {
                                  size: 20,
                                  className:
                                    "text-amber-600 dark:text-amber-400",
                                },
                              )}
                            </div>
                          )}
                          {postId.postUrl ? (
                            <a
                              href={postId.postUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-sm font-medium text-amber-600 hover:text-amber-700 dark:text-amber-400 dark:hover:text-amber-300 transition-colors flex items-center gap-1"
                            >
                              View on {postId.platform}{" "}
                              <span className="transform transition-transform group-hover:translate-x-0.5">
                                →
                              </span>
                            </a>
                          ) : (
                            <span className="text-sm font-medium text-amber-900 dark:text-amber-100">
                              {postId.platform} Post Created
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}