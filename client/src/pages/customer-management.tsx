import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, MessageSquare, Calendar, Star, Phone, Mail, ChevronLeft, ChevronRight, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { useState } from "react";
import { format, addWeeks, subWeeks, startOfWeek, addDays } from "date-fns";

export default function CustomerManagementPage() {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [currentWeek, setCurrentWeek] = useState<Date>(new Date());

  const weekStart = startOfWeek(currentWeek, { weekStartsOn: 0 });
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  const goToPreviousWeek = () => setCurrentWeek(subWeeks(currentWeek, 1));
  const goToNextWeek = () => setCurrentWeek(addWeeks(currentWeek, 1));

  // Sample appointment data - replace with real data
  const appointments = [
    {
      id: 1,
      patient: "Sarah Johnson",
      type: "Cleaning",
      time: "9:00 AM",
      duration: "45 min",
      date: format(addDays(weekStart, 1), "yyyy-MM-dd"),
      status: "confirmed"
    },
    {
      id: 2,
      patient: "Michael Chen",
      type: "Filling",
      time: "2:30 PM",
      duration: "60 min",
      date: format(addDays(weekStart, 2), "yyyy-MM-dd"),
      status: "confirmed"
    },
    {
      id: 3,
      patient: "Emily Rodriguez",
      type: "Consultation",
      time: "11:00 AM",
      duration: "30 min",
      date: format(addDays(weekStart, 4), "yyyy-MM-dd"),
      status: "pending"
    }
  ];

  const getAppointmentsForDate = (date: Date) => {
    const dateStr = format(date, "yyyy-MM-dd");
    return appointments.filter(apt => apt.date === dateStr);
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <Users className="h-8 w-8 text-primary" />
        <h1 className="text-3xl font-bold">Customer Management</h1>
      </div>

      {/* Appointment Calendar Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <Card className="shadow-lg shadow-[#1bf7da]/30 border-[#1bf7da]/40 dark:shadow-[#16d4b8]/30 dark:border-[#16d4b8]/40">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Appointment Calendar
            </CardTitle>
          </CardHeader>
          <CardContent>
            <CalendarComponent
              mode="single"
              selected={selectedDate}
              onSelect={(date) => date && setSelectedDate(date)}
              className="rounded-md border shadow-md shadow-[#1bf7da]/40 dark:shadow-[#16d4b8]/40"
            />
            <p className="text-xs text-muted-foreground mt-3 border-t pt-3">
              Dental OS can map in appointments from Google Calendar, Monday.com, HubSpot, Go High Level, and other scheduling platforms.
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-lg shadow-[#1bf7da]/30 border-[#1bf7da]/40 dark:shadow-[#16d4b8]/30 dark:border-[#16d4b8]/40">
          <CardHeader>
            <CardTitle>Selected Date Details</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <h3 className="font-semibold">{format(selectedDate, "EEEE, MMMM d, yyyy")}</h3>
              {getAppointmentsForDate(selectedDate).length > 0 ? (
                <div className="space-y-2">
                  {getAppointmentsForDate(selectedDate).map((apt) => (
                    <div key={apt.id} className="p-3 bg-blue-50 dark:bg-blue-950 rounded-lg">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">{apt.patient}</p>
                          <p className="text-sm text-muted-foreground">{apt.type}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">{apt.time}</p>
                          <p className="text-sm text-muted-foreground">{apt.duration}</p>
                        </div>
                      </div>
                      <div className="mt-2">
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          apt.status === 'confirmed' 
                            ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                            : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                        }`}>
                          {apt.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground">No appointments scheduled for this date.</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Weekly View Section */}
      <Card className="shadow-xl shadow-[#1bf7da]/40 border-[#1bf7da]/50 dark:shadow-[#16d4b8]/40 dark:border-[#16d4b8]/50">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Weekly Schedule Overview
            </CardTitle>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={goToPreviousWeek}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="text-sm font-medium px-3">
                {format(weekStart, "MMM d")} - {format(addDays(weekStart, 6), "MMM d, yyyy")}
              </span>
              <Button variant="outline" size="sm" onClick={goToNextWeek}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-7 gap-2">
            {weekDays.map((day, index) => {
              const dayAppointments = getAppointmentsForDate(day);
              return (
                <div key={index} className="border rounded-lg p-3 min-h-[120px] shadow-sm shadow-[#1bf7da]/25 dark:shadow-[#16d4b8]/25">
                  <div className="text-center mb-2">
                    <p className="text-xs font-medium text-muted-foreground">
                      {format(day, "EEE")}
                    </p>
                    <p className="text-sm font-semibold">{format(day, "d")}</p>
                  </div>
                  <div className="space-y-1">
                    {dayAppointments.map((apt) => (
                      <div key={apt.id} className="text-xs p-2 bg-blue-100 dark:bg-blue-900 rounded">
                        <p className="font-medium truncate">{apt.patient}</p>
                        <p className="text-muted-foreground">{apt.time}</p>
                        <p className="text-muted-foreground">{apt.type}</p>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
          
          {/* Weekly Summary */}
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-green-50 dark:bg-green-950 p-4 rounded-lg shadow-md shadow-[#1bf7da]/35 dark:shadow-[#16d4b8]/35">
              <h3 className="font-semibold text-green-900 dark:text-green-100">Total Appointments</h3>
              <p className="text-2xl font-bold text-green-900 dark:text-green-100">
                {appointments.filter(apt => {
                  const aptDate = new Date(apt.date);
                  return aptDate >= weekStart && aptDate <= addDays(weekStart, 6);
                }).length}
              </p>
              <p className="text-sm text-green-700 dark:text-green-300">This week</p>
            </div>
            <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-lg shadow-md shadow-[#1bf7da]/35 dark:shadow-[#16d4b8]/35">
              <h3 className="font-semibold text-blue-900 dark:text-blue-100">Confirmed</h3>
              <p className="text-2xl font-bold text-blue-900 dark:text-blue-100">
                {appointments.filter(apt => 
                  apt.status === 'confirmed' && 
                  new Date(apt.date) >= weekStart && 
                  new Date(apt.date) <= addDays(weekStart, 6)
                ).length}
              </p>
              <p className="text-sm text-blue-700 dark:text-blue-300">Appointments</p>
            </div>
            <div className="bg-yellow-50 dark:bg-yellow-950 p-4 rounded-lg shadow-md shadow-[#1bf7da]/35 dark:shadow-[#16d4b8]/35">
              <h3 className="font-semibold text-yellow-900 dark:text-yellow-100">Pending</h3>
              <p className="text-2xl font-bold text-yellow-900 dark:text-yellow-100">
                {appointments.filter(apt => 
                  apt.status === 'pending' && 
                  new Date(apt.date) >= weekStart && 
                  new Date(apt.date) <= addDays(weekStart, 6)
                ).length}
              </p>
              <p className="text-sm text-yellow-700 dark:text-yellow-300">Confirmations needed</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Patient Database
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              Manage your Austin dental practice patient database and contact information.
            </p>
            <Button className="mt-3" variant="outline">
              View Patients
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5" />
              Communication Hub
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              Centralized communication platform for patient interactions and follow-ups.
            </p>
            <Button className="mt-3" variant="outline">
              Open Messages
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Appointment Tracking
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              Track patient appointments and schedule follow-up communications.
            </p>
            <Button className="mt-3" variant="outline">
              View Schedule
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Star className="h-5 w-5" />
              Review Management
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              Monitor and respond to patient reviews across social platforms.
            </p>
            <Button className="mt-3" variant="outline">
              Manage Reviews
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Phone className="h-5 w-5" />
              Follow-up Campaigns
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              Automated follow-up campaigns for patient retention and care reminders.
            </p>
            <Button className="mt-3" variant="outline">
              Create Campaign
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mail className="h-5 w-5" />
              Patient Feedback
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              Collect and analyze patient feedback to improve practice services.
            </p>
            <Button className="mt-3" variant="outline">
              View Feedback
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Customer Insights</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground mb-4">
            Comprehensive customer insights for your Austin dental practice.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-lg">
              <h3 className="font-semibold text-blue-900 dark:text-blue-100">Patient Satisfaction</h3>
              <p className="text-sm text-blue-700 dark:text-blue-300">Monitor patient satisfaction scores and feedback</p>
            </div>
            <div className="bg-green-50 dark:bg-green-950 p-4 rounded-lg">
              <h3 className="font-semibold text-green-900 dark:text-green-100">Retention Rates</h3>
              <p className="text-sm text-green-700 dark:text-green-300">Track patient retention and loyalty metrics</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}