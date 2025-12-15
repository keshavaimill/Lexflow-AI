import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface Deadline {
  date: string;
  title: string;
  description: string;
  type: string;
  clients?: number;
  priority?: 'high' | 'medium' | 'low';
}

interface CalendarViewProps {
  deadlines: Deadline[];
  onDateClick?: (date: Date) => void;
}

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export function CalendarView({ deadlines, onDateClick }: CalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<'month' | 'week'>('month');
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDayOfMonth = new Date(year, month, 1);
  const lastDayOfMonth = new Date(year, month + 1, 0);
  const daysInMonth = lastDayOfMonth.getDate();
  const startingDay = firstDayOfMonth.getDay();

  const getDeadlinesForDate = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0];
    return deadlines.filter(d => d.date === dateStr);
  };

  const navigateMonth = (direction: number) => {
    setCurrentDate(new Date(year, month + direction, 1));
  };

  const navigateWeek = (direction: number) => {
    const newDate = new Date(currentDate);
    newDate.setDate(currentDate.getDate() + (direction * 7));
    setCurrentDate(newDate);
  };

  const handleDateClick = (day: number) => {
    const clickedDate = new Date(year, month, day);
    setSelectedDate(clickedDate);
    onDateClick?.(clickedDate);
  };

  const renderMonthView = () => {
    const days = [];
    
    // Empty cells for days before the first day of month
    for (let i = 0; i < startingDay; i++) {
      days.push(<div key={`empty-${i}`} className="h-24 bg-muted/30" />);
    }

    // Days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      const dayDeadlines = getDeadlinesForDate(date);
      const isToday = new Date().toDateString() === date.toDateString();
      const isSelected = selectedDate?.toDateString() === date.toDateString();

      days.push(
        <div
          key={day}
          onClick={() => handleDateClick(day)}
          className={cn(
            "h-24 p-2 border border-border/50 cursor-pointer transition-colors hover:bg-muted/50",
            isToday && "bg-accent/10 border-accent",
            isSelected && "ring-2 ring-accent"
          )}
        >
          <div className={cn(
            "text-sm font-medium mb-1",
            isToday && "text-accent"
          )}>
            {day}
          </div>
          <div className="space-y-1 overflow-hidden">
            {dayDeadlines.slice(0, 2).map((deadline, idx) => (
              <div
                key={idx}
                className={cn(
                  "text-xs px-1.5 py-0.5 rounded truncate",
                  deadline.type === 'GST' && "bg-info/20 text-info",
                  deadline.type === 'TDS' && "bg-warning/20 text-warning",
                  deadline.type === 'Income Tax' && "bg-success/20 text-success",
                  deadline.type === 'ROC' && "bg-destructive/20 text-destructive"
                )}
              >
                {deadline.title}
              </div>
            ))}
            {dayDeadlines.length > 2 && (
              <div className="text-xs text-muted-foreground">
                +{dayDeadlines.length - 2} more
              </div>
            )}
          </div>
        </div>
      );
    }

    return days;
  };

  const renderWeekView = () => {
    const startOfWeek = new Date(currentDate);
    startOfWeek.setDate(currentDate.getDate() - currentDate.getDay());

    const weekDays = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + i);
      const dayDeadlines = getDeadlinesForDate(date);
      const isToday = new Date().toDateString() === date.toDateString();

      weekDays.push(
        <div key={i} className="flex-1 min-w-0">
          <div className={cn(
            "text-center py-2 border-b",
            isToday && "bg-accent/10"
          )}>
            <div className="text-xs text-muted-foreground">{DAYS[i]}</div>
            <div className={cn(
              "text-lg font-semibold",
              isToday && "text-accent"
            )}>
              {date.getDate()}
            </div>
          </div>
          <div className="p-2 space-y-2 min-h-[300px]">
            {dayDeadlines.map((deadline, idx) => (
              <Card key={idx} className="p-2">
                <div className="text-xs font-medium">{deadline.title}</div>
                <div className="text-xs text-muted-foreground mt-1">{deadline.description}</div>
                <Badge variant="outline" className="text-xs mt-1">{deadline.type}</Badge>
              </Card>
            ))}
          </div>
        </div>
      );
    }

    return weekDays;
  };

  const selectedDateDeadlines = selectedDate ? getDeadlinesForDate(selectedDate) : [];

  return (
    <div className="space-y-4">
      {/* Calendar Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h2 className="text-xl font-semibold">
            {MONTHS[month]} {year}
          </h2>
          <div className="flex items-center gap-1">
            <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => view === 'month' ? navigateMonth(-1) : navigateWeek(-1)}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={() => setCurrentDate(new Date())}>
              Today
            </Button>
            <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => view === 'month' ? navigateMonth(1) : navigateWeek(1)}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant={view === 'month' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setView('month')}
          >
            Month
          </Button>
          <Button
            variant={view === 'week' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setView('week')}
          >
            Week
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* Calendar Grid */}
        <div className="lg:col-span-3">
          <Card>
            <CardContent className="p-0">
              {view === 'month' ? (
                <>
                  {/* Day headers */}
                  <div className="grid grid-cols-7 bg-muted">
                    {DAYS.map(day => (
                      <div key={day} className="p-2 text-center text-sm font-medium text-muted-foreground">
                        {day}
                      </div>
                    ))}
                  </div>
                  {/* Calendar days */}
                  <div className="grid grid-cols-7">
                    {renderMonthView()}
                  </div>
                </>
              ) : (
                <div className="flex">
                  {renderWeekView()}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Selected Date Details */}
        <div className="space-y-4">
          {selectedDate && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <CalendarIcon className="h-4 w-4 text-accent" />
                  {selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {selectedDateDeadlines.length > 0 ? (
                  <div className="space-y-3">
                    {selectedDateDeadlines.map((deadline, idx) => (
                      <div key={idx} className="p-3 bg-muted rounded-lg">
                        <div className="flex items-start justify-between">
                          <div>
                            <div className="font-medium text-sm">{deadline.title}</div>
                            <div className="text-xs text-muted-foreground mt-1">{deadline.description}</div>
                          </div>
                          <Badge variant="outline" className="text-xs">{deadline.type}</Badge>
                        </div>
                        {deadline.clients && (
                          <div className="text-xs text-muted-foreground mt-2">
                            {deadline.clients} clients affected
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-4 text-muted-foreground text-sm">
                    No deadlines on this date
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Upcoming Deadlines Summary */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-warning" />
                Upcoming This Week
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {deadlines.slice(0, 5).map((deadline, idx) => (
                  <div key={idx} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <Clock className="h-3 w-3 text-muted-foreground" />
                      <span className="truncate max-w-[120px]">{deadline.title}</span>
                    </div>
                    <span className="text-xs text-muted-foreground">{deadline.date.split('-')[2]}/{deadline.date.split('-')[1]}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Legend */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Legend</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex items-center gap-2 text-xs">
                <div className="w-3 h-3 rounded bg-info/20" />
                <span>GST Returns</span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <div className="w-3 h-3 rounded bg-warning/20" />
                <span>TDS/TCS</span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <div className="w-3 h-3 rounded bg-success/20" />
                <span>Income Tax</span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <div className="w-3 h-3 rounded bg-destructive/20" />
                <span>ROC/MCA</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
