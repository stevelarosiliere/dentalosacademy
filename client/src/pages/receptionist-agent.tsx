import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Phone, Clock, User, Calendar, CheckCircle, AlertCircle, XCircle, TrendingUp, Users, MessageSquare } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { format, subDays } from "date-fns";

export default function ReceptionistAgentPage() {
  // Sample call data - replace with real n8n data
  const callData = [
    {
      id: 1,
      phoneNumber: "(512) 555-0123",
      callerName: "Sarah Johnson",
      date: new Date(),
      time: "2:15 PM",
      duration: "4:32",
      status: "appointment_booked",
      leadQuality: "hot",
      serviceInterest: "Teeth Whitening",
      customerType: "Existing Customer",
      insuranceProvider: "Delta Dental",
      appointmentDate: "2025-08-28",
      appointmentTime: "10:00 AM",
      notes: "Interested in cosmetic procedures, specifically teeth whitening. Mentioned friend referral."
    },
    {
      id: 2,
      phoneNumber: "(512) 555-0456",
      callerName: "Michael Chen",
      date: subDays(new Date(), 1),
      time: "11:45 AM",
      duration: "2:18",
      status: "qualified_lead",
      leadQuality: "warm",
      serviceInterest: "General Cleaning",
      customerType: "New Customer",
      insuranceProvider: "Cigna",
      appointmentDate: null,
      appointmentTime: null,
      notes: "New to Austin, looking for a dental practice. Needs routine cleaning and exam."
    },
    {
      id: 3,
      phoneNumber: "(512) 555-0789",
      callerName: "Emily Rodriguez",
      date: subDays(new Date(), 2),
      time: "4:20 PM",
      duration: "6:15",
      status: "appointment_booked",
      leadQuality: "hot",
      serviceInterest: "Emergency Consultation",
      customerType: "New Customer",
      insuranceProvider: "Blue Cross Blue Shield",
      appointmentDate: "2025-08-27",
      appointmentTime: "9:30 AM",
      notes: "Dental emergency - tooth pain. Urgent appointment needed. Insurance verified."
    },
    {
      id: 4,
      phoneNumber: "(512) 555-0321",
      callerName: "Unknown Caller",
      date: subDays(new Date(), 3),
      time: "1:10 PM",
      duration: "0:45",
      status: "not_qualified",
      leadQuality: "cold",
      serviceInterest: "N/A",
      customerType: "N/A",
      insuranceProvider: "N/A",
      appointmentDate: null,
      appointmentTime: null,
      notes: "Sales call - not a patient. Call terminated early."
    }
  ];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "appointment_booked":
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case "qualified_lead":
        return <AlertCircle className="h-5 w-5 text-yellow-600" />;
      case "not_qualified":
        return <XCircle className="h-5 w-5 text-red-600" />;
      default:
        return <Phone className="h-5 w-5 text-gray-600" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "appointment_booked":
        return <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">Appointment Booked</Badge>;
      case "qualified_lead":
        return <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200">Qualified Lead</Badge>;
      case "not_qualified":
        return <Badge className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200">Not Qualified</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200">Unknown</Badge>;
    }
  };

  const getLeadQualityBadge = (quality: string) => {
    switch (quality) {
      case "hot":
        return <Badge className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200">🔥 Hot</Badge>;
      case "warm":
        return <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200">🌡️ Warm</Badge>;
      case "cold":
        return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">❄️ Cold</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200">Unknown</Badge>;
    }
  };

  const totalCalls = callData.length;
  const appointmentsBooked = callData.filter(call => call.status === "appointment_booked").length;
  const qualifiedLeads = callData.filter(call => call.status === "qualified_lead").length;
  const conversionRate = Math.round((appointmentsBooked / totalCalls) * 100);

  return (
    <div className="min-h-screen bg-white dark:bg-slate-900 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header Section */}
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center gap-3">
            <div className="p-3 bg-[#1bf7da]/20 rounded-full">
              <Phone className="h-8 w-8 text-[#1bf7da]" />
            </div>
            <h1 className="text-4xl font-bold text-black dark:text-white">
              Receptionist Agent
            </h1>
          </div>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            AI-powered phone system managing inbound calls, qualifying leads, and booking appointments for your Austin dental practice
          </p>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="border-2 border-[#1bf7da]/40 shadow-lg shadow-[#1bf7da]/20 bg-white dark:bg-slate-800">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 dark:text-gray-300 text-sm font-medium">Total Calls</p>
                  <p className="text-3xl font-bold text-black dark:text-white">{totalCalls}</p>
                  <p className="text-gray-500 dark:text-gray-400 text-xs mt-1">This week</p>
                </div>
                <Phone className="h-10 w-10 text-[#1bf7da]" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-2 border-[#1bf7da]/40 shadow-lg shadow-[#1bf7da]/20 bg-white dark:bg-slate-800">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 dark:text-gray-300 text-sm font-medium">Appointments</p>
                  <p className="text-3xl font-bold text-black dark:text-white">{appointmentsBooked}</p>
                  <p className="text-gray-500 dark:text-gray-400 text-xs mt-1">Successfully booked</p>
                </div>
                <Calendar className="h-10 w-10 text-[#1bf7da]" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-2 border-[#1bf7da]/40 shadow-lg shadow-[#1bf7da]/20 bg-white dark:bg-slate-800">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 dark:text-gray-300 text-sm font-medium">Qualified Leads</p>
                  <p className="text-3xl font-bold text-black dark:text-white">{qualifiedLeads}</p>
                  <p className="text-gray-500 dark:text-gray-400 text-xs mt-1">Need follow-up</p>
                </div>
                <Users className="h-10 w-10 text-[#1bf7da]" />
              </div>
            </CardContent>
          </Card>

        </div>

        {/* Recent Calls Section */}
        <Card className="shadow-xl border-2 border-[#1bf7da]/40 bg-white dark:bg-slate-800">
          <CardHeader className="border-b border-[#1bf7da]/20 bg-[#1bf7da]/5 rounded-t-lg">
            <CardTitle className="text-2xl flex items-center gap-3">
              <MessageSquare className="h-6 w-6 text-[#1bf7da]" />
              Recent Phone Calls
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-6">
              {callData.map((call) => (
                <div key={call.id} className="group bg-white dark:bg-slate-800 rounded-xl p-6 border-2 border-gray-200 dark:border-slate-600 hover:border-[#1bf7da]/40 hover:shadow-lg hover:shadow-[#1bf7da]/20 transition-all duration-300">
                  
                  {/* Call Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-4">
                      <div className="p-2 bg-[#1bf7da]/20 rounded-full">
                        {getStatusIcon(call.status)}
                      </div>
                      <div>
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white">{call.callerName}</h3>
                        <p className="text-gray-600 dark:text-gray-300 font-mono">{call.phoneNumber}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{format(call.date, "EEEE, MMM d")}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{call.time}</p>
                    </div>
                  </div>

                  {/* Call Details Grid */}
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-4">
                    <div className="bg-white dark:bg-slate-800 p-3 rounded-lg border">
                      <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Duration</p>
                      <p className="font-semibold text-gray-900 dark:text-white">{call.duration}</p>
                    </div>
                    <div className="bg-white dark:bg-slate-800 p-3 rounded-lg border">
                      <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Service Interest</p>
                      <p className="font-semibold text-gray-900 dark:text-white">{call.serviceInterest}</p>
                    </div>
                    <div className="bg-white dark:bg-slate-800 p-3 rounded-lg border">
                      <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Lead Quality</p>
                      {getLeadQualityBadge(call.leadQuality)}
                    </div>
                    <div className="bg-white dark:bg-slate-800 p-3 rounded-lg border">
                      <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Customer Type</p>
                      <p className="font-semibold text-gray-900 dark:text-white text-sm">{call.customerType}</p>
                    </div>
                    <div className="bg-white dark:bg-slate-800 p-3 rounded-lg border">
                      <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Insurance</p>
                      <p className="font-semibold text-gray-900 dark:text-white text-sm">{call.insuranceProvider}</p>
                    </div>
                    <div className="bg-white dark:bg-slate-800 p-3 rounded-lg border">
                      <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Status</p>
                      {getStatusBadge(call.status)}
                    </div>
                  </div>

                  {/* Appointment Details */}
                  {call.appointmentDate && (
                    <div className="bg-[#1bf7da]/10 dark:bg-[#1bf7da]/20 p-4 rounded-lg border border-[#1bf7da]/30 mb-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Calendar className="h-5 w-5 text-[#1bf7da]" />
                        <span className="font-semibold text-black dark:text-white">Appointment Scheduled</span>
                      </div>
                      <p className="text-gray-700 dark:text-gray-200 font-medium">
                        {format(new Date(call.appointmentDate), "EEEE, MMMM d, yyyy")} at {call.appointmentTime}
                      </p>
                    </div>
                  )}

                  {/* Notes */}
                  <div className="bg-gray-50 dark:bg-slate-700 p-4 rounded-lg border mb-4">
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-2 font-medium">Call Notes</p>
                    <p className="text-gray-700 dark:text-gray-300 leading-relaxed">{call.notes}</p>
                  </div>

                  {/* Action Buttons */}
                  {call.status === "qualified_lead" && (
                    <div className="flex flex-wrap gap-3">
                      <Button size="sm" className="bg-[#1bf7da] hover:bg-[#16d4b8] text-black font-medium">
                        Schedule Follow-up
                      </Button>
                      <Button size="sm" variant="outline">
                        Send Information
                      </Button>
                      <Button size="sm" variant="outline">
                        Add to CRM
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Integration Footer */}
        <Card className="shadow-lg border-2 border-[#1bf7da]/40 bg-white dark:bg-slate-800">
          <CardContent className="p-6 text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <div className="w-2 h-2 bg-[#1bf7da] rounded-full animate-pulse"></div>
              <p className="font-semibold text-black dark:text-white">Live Integration Active</p>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Connected to n8n workflow • Automatically capturing and qualifying inbound calls • Real-time appointment booking
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}