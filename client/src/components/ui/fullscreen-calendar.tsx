"use client"

import * as React from "react"
import {
  add,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  getDay,
  isEqual,
  isSameDay,
  isSameMonth,
  isToday,
  parse,
  parseISO,
  startOfToday,
  startOfMonth,
  startOfWeek,
} from "date-fns"
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  PlusCircleIcon,
  SearchIcon,
  X,
  Clock,
  BarChart2,
  Edit,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { useMediaQuery } from "@/hooks/use-media-query"
import { SiLinkedin, SiYoutube, SiTiktok, SiFacebook, SiInstagram } from "react-icons/si"
import { FaTwitter } from "react-icons/fa"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useLocation } from "wouter";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

const platformIcons: Record<string, React.ComponentType<any>> = {
  linkedin: SiLinkedin,
  twitter: FaTwitter,
  youtube: SiYoutube,
  tiktok: SiTiktok,
  facebook: SiFacebook,
  instagram: SiInstagram
};

const PlatformIcon = ({ platform }: { platform: string }) => {
  switch (platform.toLowerCase()) {
    case 'linkedin':
      return <SiLinkedin className="h-3 w-3 text-[#0A66C2]" />;
    case 'twitter':
      return <FaTwitter className="h-3 w-3 text-[#1DA1F2]" />;
    case 'youtube':
      return <SiYoutube className="h-3 w-3 text-[#FF0000]" />;
    case 'tiktok':
      return <SiTiktok className="h-3 w-3 text-[#000000]" />;
    case 'facebook':
      return <SiFacebook className="h-3 w-3 text-[#1877F2]" />;
    case 'instagram':
      return <SiInstagram className="h-3 w-3 text-[#E4405F]" />;
    default:
      return null;
  }
};

const colStartClasses = [
  "",
  "col-start-2",
  "col-start-3",
  "col-start-4",
  "col-start-5",
  "col-start-6",
  "col-start-7",
]

export function FullScreenCalendar({ data, currentUtcTime }: FullScreenCalendarProps) {
  const { toast } = useToast();
  const today = startOfToday()
  const [selectedDay, setSelectedDay] = React.useState(today)
  const [currentMonth, setCurrentMonth] = React.useState(format(today, "MMM-yyyy"))
  const [isDialogOpen, setIsDialogOpen] = React.useState(false)
  const firstDayCurrentMonth = parse(currentMonth, "MMM-yyyy", new Date())
  const isDesktop = useMediaQuery("(min-width: 768px)")
  const [location, setLocation] = useLocation();

  // Get all days to display in the calendar grid, including proper padding for start/end of month
  const days = React.useMemo(() => {
    let calendarDays;
    
    // Special logic for May to ensure May 31st is included
    if (format(firstDayCurrentMonth, "MMMM") === "May") {
      // Create explicit dates for May
      const may1 = new Date(firstDayCurrentMonth.getFullYear(), 4, 1);
      
      // Explicitly create May 31st (making sure to use the correct date)
      // JavaScript months are 0-indexed, so May is 4
      const may31 = new Date(firstDayCurrentMonth.getFullYear(), 4, 31);
      
      // Also create June 1st to ensure we go into next month
      const june1 = new Date(firstDayCurrentMonth.getFullYear(), 5, 1);
      
      // Get calendar boundaries - start from the week containing May 1
      const calendarStart = startOfWeek(may1, { weekStartsOn: 0 });
      
      // For end date, use the Saturday of the week containing May 31 / June 1
      const calendarEnd = endOfWeek(june1, { weekStartsOn: 0 });
      
      // Debug logs
      console.log("May calendar with June 1 extension:", {
        month: format(firstDayCurrentMonth, "MMMM yyyy"),
        firstDay: format(may1, "yyyy-MM-dd"),
        lastDay: format(may31, "yyyy-MM-dd"),
        june1: format(june1, "yyyy-MM-dd"),
        start: format(calendarStart, "yyyy-MM-dd"),
        end: format(calendarEnd, "yyyy-MM-dd")
      });
      
      // Get days for May including first week of June to ensure all of May is shown
      calendarDays = eachDayOfInterval({ 
        start: calendarStart, 
        end: calendarEnd 
      });
    } else {
      // Standard calendar calculation for other months, with extra care for months with 31 days
      const firstDay = startOfMonth(firstDayCurrentMonth);
      const lastDay = endOfMonth(firstDayCurrentMonth);
      
      // For months with 31 days, we need to make sure the last day is included
      // by generating dates for the first day of the next month as well
      const isLongMonth = lastDay.getDate() === 31;
      
      // Get the start date (first Sunday on or before first day of month)
      const calendarStart = startOfWeek(firstDay, { weekStartsOn: 0 });
      
      let calendarEnd;
      if (isLongMonth) {
        // Create first day of next month
        const nextMonthFirstDay = add(lastDay, { days: 1 });
        // Get the end date (last Saturday on or after last day of month)
        calendarEnd = endOfWeek(nextMonthFirstDay, { weekStartsOn: 0 });
        
        console.log(`Calendar for month with 31 days: ${format(firstDayCurrentMonth, "MMMM yyyy")}`, {
          monthStart: format(firstDay, "yyyy-MM-dd"),
          monthEnd: format(lastDay, "yyyy-MM-dd"),
          nextMonthFirst: format(nextMonthFirstDay, "yyyy-MM-dd"),
          calendarStart: format(calendarStart, "yyyy-MM-dd"),
          calendarEnd: format(calendarEnd, "yyyy-MM-dd")
        });
      } else {
        // Standard end date calculation for months with fewer than 31 days
        calendarEnd = endOfWeek(lastDay, { weekStartsOn: 0 });
      }
      
      // Get all days for the calendar grid
      calendarDays = eachDayOfInterval({ 
        start: calendarStart, 
        end: calendarEnd 
      });
    }
    
    // Convert to UTC dates to ensure consistent date handling across timezones
    return calendarDays.map(day => {
      return new Date(Date.UTC(
        day.getFullYear(),
        day.getMonth(),
        day.getDate()
      ))
    })
  }, [firstDayCurrentMonth])

  // Find events for selected day using UTC comparison
  const selectedDayEvents = React.useMemo(() => {
    const selectedDayStr = format(selectedDay, 'yyyy-MM-dd')
    return data.find(item => {
      // Extract just the date part from the schedule date
      const scheduleDate = item.day.toISOString().split('T')[0]
      return scheduleDate === selectedDayStr
    })?.events || []
  }, [selectedDay, data])

  const formatEventTime = (dateTimeStr: string) => {
    try {
      const date = parseISO(dateTimeStr)
      const hours = date.getUTCHours()
      const minutes = date.getUTCMinutes().toString().padStart(2, '0')
      const ampm = hours >= 12 ? 'PM' : 'AM'
      const hour12 = hours % 12 || 12

      return `${hour12}:${minutes} ${ampm} UTC`
    } catch (e) {
      console.error("Error formatting date:", e)
      return "Invalid time"
    }
  }

  function previousMonth() {
    const firstDayNextMonth = add(firstDayCurrentMonth, { months: -1 })
    setCurrentMonth(format(firstDayNextMonth, "MMM-yyyy"))
  }

  function nextMonth() {
    const firstDayNextMonth = add(firstDayCurrentMonth, { months: 1 })
    setCurrentMonth(format(firstDayNextMonth, "MMM-yyyy"))
  }

  function handleDayClick(day: Date) {
    setSelectedDay(day)
    setIsDialogOpen(true)
  }

  const handleGetStatistics = async (event: Event) => {
    console.log('Getting statistics for post:', {
      ayrshare_id: event.ayrshare_id
    });

    if (!event.ayrshare_id) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "No Ayrshare post ID found for this post"
      });
      return;
    }

    // Store the postId in sessionStorage before navigation
    sessionStorage.setItem('post_statistics_id', event.ayrshare_id);
    setLocation(`/post-statistics`);
    setIsDialogOpen(false);
  };

  const handleEditPost = (event: Event) => {
    // Store the post data in sessionStorage for editing
    sessionStorage.setItem('edit_post_data', JSON.stringify(event));
    setLocation(`/upload-schedule`);
    setIsDialogOpen(false);
  };

  return (
    <>
      <div className="flex flex-col scale-90 origin-top">
        {/* Calendar Header */}
        <div className="flex flex-col space-y-2 p-2 md:flex-row md:items-center md:justify-between md:space-y-0 lg:flex-none border-b">
          <div className="flex flex-auto items-center justify-between md:justify-start gap-3">
            <div className="flex items-center gap-3">
              <div className="hidden w-14 flex-col items-center justify-center rounded-lg border bg-muted p-0.5 md:flex">
                <h1 className="text-xs uppercase text-muted-foreground">
                  {format(today, "MMM")}
                </h1>
                <div className="flex w-full items-center justify-center rounded-lg border bg-background p-0.5 text-sm font-bold">
                  <span>{format(today, "d")}</span>
                </div>
              </div>
              <div className="flex flex-col">
                <h2 className="text-sm font-semibold text-foreground">
                  {format(firstDayCurrentMonth, "MMMM, yyyy")}
                </h2>
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Clock className="h-3 w-3" />
                  Current UTC Time: {formatEventTime(currentUtcTime.toISOString())}
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-lg shadow-sm shadow-black/5">
              <Button
                onClick={previousMonth}
                className="rounded-none shadow-none first:rounded-s-lg last:rounded-e-lg focus-visible:z-10"
                variant="outline"
                size="sm"
              >
                <ChevronLeftIcon size={12} strokeWidth={2} />
              </Button>
              <Button
                onClick={() => setSelectedDay(today)}
                className="rounded-none shadow-none first:rounded-s-lg last:rounded-e-lg focus-visible:z-10"
                variant="outline"
                size="sm"
              >
                Today
              </Button>
              <Button
                onClick={nextMonth}
                className="rounded-none shadow-none first:rounded-s-lg last:rounded-e-lg focus-visible:z-10"
                variant="outline"
                size="sm"
              >
                <ChevronRightIcon size={12} strokeWidth={2} />
              </Button>
            </div>
          </div>
        </div>

        {/* Calendar Grid */}
        <div className="lg:flex lg:flex-auto lg:flex-col">
          {/* Week Days Header */}
          <div className="grid grid-cols-7 border-2 text-center text-sm font-bold leading-6 lg:flex-none">
            <div className="border-r-2 py-2">Sun</div>
            <div className="border-r-2 py-2">Mon</div>
            <div className="border-r-2 py-2">Tue</div>
            <div className="border-r-2 py-2">Wed</div>
            <div className="border-r-2 py-2">Thu</div>
            <div className="border-r-2 py-2">Fri</div>
            <div className="py-2">Sat</div>
          </div>

          {/* Calendar Days */}
          <div className="flex text-xs leading-6 lg:flex-auto">
            <div className="hidden w-full border-x lg:grid lg:grid-cols-7 auto-rows-fr">
              {days.map((day, dayIdx) => {
                // Find events for this day using UTC date string comparison
                const dayStr = format(day, 'yyyy-MM-dd')
                const dayEvents = data.find(item => {
                  // Extract just the date part from the schedule date
                  const scheduleDate = item.day.toISOString().split('T')[0]
                  return scheduleDate === dayStr
                })?.events || []

                // Calculate the starting column based on the day of the week (0-6)
                const dayOfWeek = getDay(day)
                
                // For the first day of the month, apply the appropriate column start class
                const isFirstDayOfMonth = dayIdx === 0
                const columnStart = isFirstDayOfMonth ? colStartClasses[dayOfWeek] : ""

                return (
                  <div
                    key={day.toISOString()}
                    onClick={() => handleDayClick(day)}
                    className={cn(
                      "relative flex flex-col border-b-2 border-r-2 hover:bg-muted focus:z-10 cursor-pointer min-h-[120px]",
                      columnStart,
                      !isEqual(day, selectedDay) && "hover:bg-accent",
                    )}
                  >
                    <header className="flex items-center justify-between p-2">
                      <button
                        type="button"
                        className={cn(
                          "flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold hover:border-2",
                          isEqual(day, selectedDay) && "text-primary-foreground",
                          // Current month days - normal text
                          !isEqual(day, selectedDay) &&
                            !isToday(day) &&
                            isSameMonth(day, firstDayCurrentMonth) &&
                            "text-foreground",
                          // Days from adjacent months - dimmed text
                          !isEqual(day, selectedDay) &&
                            !isToday(day) &&
                            !isSameMonth(day, firstDayCurrentMonth) &&
                            "text-muted-foreground opacity-40",
                          // Selected day that is also today
                          isEqual(day, selectedDay) &&
                            isToday(day) &&
                            "border-none bg-primary",
                          // Selected day that is not today
                          isEqual(day, selectedDay) &&
                            !isToday(day) &&
                            "bg-foreground",
                          // Make both selected day and today bold
                          (isEqual(day, selectedDay) || isToday(day)) &&
                            "font-bold",
                        )}
                      >
                        <time dateTime={format(day, "yyyy-MM-dd")} className="font-bold">
                          {format(day, "d")}
                        </time>
                      </button>
                    </header>
                    {dayEvents.length > 0 && (
                      <div className="flex flex-col flex-1 justify-between">
                        <div className="-mx-0.5 flex flex-wrap gap-1 min-h-[24px] justify-center px-2">
                          {dayEvents.flatMap(event =>
                            event.platforms.map((platform, platformIdx) => (
                              <div 
                                key={`${event.id}-${platformIdx}`} 
                                className="flex items-center justify-center scale-110"
                              >
                                <PlatformIcon platform={platform} />
                              </div>
                            ))
                          )}
                        </div>
                        <div className="text-xs font-medium text-foreground text-center border-t-2 mt-auto h-[28px] flex items-center justify-center gap-2">
                          <span>{dayEvents.length} post{dayEvents.length > 1 ? 's' : ''}</span>
                          <span className="text-muted-foreground/75">|</span>
                          <span>{dayEvents.reduce((total, event) => total + event.platforms.length, 0)} platforms</span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            <div className="isolate grid w-full grid-cols-7 auto-rows-fr lg:hidden">
              {days.map((day, dayIdx) => {
                const dayStr = format(day, 'yyyy-MM-dd')
                const dayEvents = data.find(item => {
                  const scheduleDate = item.day.toISOString().split('T')[0]
                  return scheduleDate === dayStr
                })?.events || []

                // Calculate the starting column based on the day of the week (0-6)
                const dayOfWeek = getDay(day)
                
                // For the first day of the month, apply the appropriate column start class
                const isFirstDayOfMonth = dayIdx === 0
                const columnStart = isFirstDayOfMonth ? colStartClasses[dayOfWeek] : ""

                return (
                  <button
                    onClick={() => handleDayClick(day)}
                    key={day.toISOString()}
                    type="button"
                    className={cn(
                      "flex h-14 flex-col border-b border-r px-3 py-2 hover:bg-muted focus:z-10",
                      columnStart,
                    )}
                  >
                    <time
                      dateTime={format(day, "yyyy-MM-dd")}
                      className={cn(
                        "ml-auto flex size-6 items-center justify-center rounded-full",
                        // Current month days - normal text
                        !isEqual(day, selectedDay) &&
                          !isToday(day) &&
                          isSameMonth(day, firstDayCurrentMonth) &&
                          "text-foreground",
                        // Days from adjacent months - dimmed text
                        !isEqual(day, selectedDay) &&
                          !isToday(day) &&
                          !isSameMonth(day, firstDayCurrentMonth) &&
                          "text-muted-foreground opacity-40",
                        // Selected day that is also today
                        isEqual(day, selectedDay) &&
                          isToday(day) &&
                          "bg-primary text-primary-foreground",
                        // Selected day that is not today
                        isEqual(day, selectedDay) &&
                          !isToday(day) &&
                          "bg-primary text-primary-foreground",
                        // Make both selected day and today bold
                        (isEqual(day, selectedDay) || isToday(day)) &&
                          "font-bold",
                      )}
                    >
                      {format(day, "d")}
                    </time>
                    {dayEvents.length > 0 && (
                      <div className="flex flex-col flex-1 justify-between mt-1">
                        <div className="-mx-0.5 flex flex-wrap gap-1 justify-center min-h-[24px]">
                          {dayEvents.flatMap(event =>
                            event.platforms.map((platform, platformIdx) => (
                              <div key={`${event.id}-${platformIdx}`} className="flex items-center justify-center">
                                <PlatformIcon platform={platform} />
                              </div>
                            ))
                          )}
                        </div>
                        <div className="text-xs text-muted-foreground text-center border-t mt-auto h-[28px] flex items-center justify-center gap-2">
                          <span>{dayEvents.length} post{dayEvents.length > 1 ? 's' : ''}</span>
                          <span className="text-muted-foreground/50">|</span>
                          <span>{dayEvents.reduce((total, event) => total + event.platforms.length, 0)} platforms</span>
                        </div>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Day Details Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-md bg-background">
          <DialogHeader className="px-6 py-4 border-b bg-card/95 sticky top-0 z-10">
            <DialogTitle className="flex items-center justify-between">
              <span className="text-xl font-bold tracking-tight">{format(selectedDay, "MMMM d, yyyy")}</span>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsDialogOpen(false)}
                className="h-8 w-8 hover:bg-muted"
              >
                <X className="h-4 w-4" />
              </Button>
            </DialogTitle>
          </DialogHeader>
          <div className="px-6 py-4 max-h-[70vh] overflow-y-auto bg-background">
            {selectedDayEvents.length > 0 ? (
              <div className="space-y-4">
                {selectedDayEvents.map((event) => (
                  <div
                    key={event.id}
                    className="flex flex-col gap-4 rounded-lg border bg-card p-6 shadow-sm"
                  >
                    <h3 className="text-lg font-semibold leading-none tracking-tight text-foreground">
                      {event.name}
                    </h3>
                    <div className="flex flex-col gap-4">
                      <div className="flex items-center text-muted-foreground">
                        <Clock className="mr-2 h-5 w-5" />
                        <span className="text-base">
                          {formatEventTime(event.datetime)}
                        </span>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Post ID: {event.ayrshare_id}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {event.platforms.map((platform, idx) => (
                          <div
                            key={idx}
                            className="flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary dark:bg-primary/20"
                          >
                            <PlatformIcon platform={platform} />
                            <span className="capitalize">{platform}</span>
                          </div>
                        ))}
                      </div>
                      <Button
                        variant="outline"
                        className="w-full flex items-center gap-2"
                        onClick={() =>
                          event.status === 'pending' || event.status === 'scheduled'
                            ? handleEditPost(event)
                            : handleGetStatistics(event)
                        }
                      >
                        {event.status === 'pending' || event.status === 'scheduled' ? (
                          <>
                            <Edit className="h-4 w-4" />
                            Edit Post
                          </>
                        ) : (
                          <>
                            <BarChart2 className="h-4 w-4" />
                            Get Post Statistics
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <p className="text-base text-muted-foreground">
                  No posts scheduled for this day
                </p>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}

interface Event {
  id: number            // This is our internal event ID for the database
  name: string         // The post content
  time: string
  datetime: string     // From scheduleDate.utc
  platforms: string[]  // From platforms array
  status: string      // The post status (success/error)
  ayrshare_id: string  // The Ayrshare Top-Level Post ID from history API 'id' field
}

interface CalendarData {
  day: Date
  events: Event[]
}

interface FullScreenCalendarProps {
  data: CalendarData[]
  currentUtcTime: Date
}