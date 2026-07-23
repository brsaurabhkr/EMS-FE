import { zodResolver } from "@hookform/resolvers/zod";
import { Edit2, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import * as z from "zod";
import { useTaskStore } from "../../store/taskStore";

// Shadcn UI Components
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "../../components/ui/alert-dialog";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import { Card, CardContent } from "../../components/ui/card";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "../../components/ui/modal";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../components/ui/table";
import { Textarea } from "../../components/ui/textarea";

const taskSchema = z.object({
  code: z.string().min(1, "Required"),
  title: z.string().min(3, "Title must be at least 3 characters"),
  description: z.string().min(5, "Description is too short"),
  assignedTo: z.string().min(1, "Please assign an employee"),
  priority: z.enum(["Low", "Medium", "High"]),
  dueDate: z.string().min(1, "Due date is required"),
  status: z.enum(["Pending", "In Progress", "Completed"]),
});

type TaskFormValues = z.infer<typeof taskSchema>;

const Task = ({ employees }: any) => {
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [taskToDelete, setTaskToDelete] = useState<number | null>(null);
  const { tasks, addTask, updateTask, deleteTask } = useTaskStore();

  const form = useForm<TaskFormValues>({
    resolver: zodResolver(taskSchema),
    defaultValues: { code: "", title: "", description: "", assignedTo: "", priority: "Medium", dueDate: "", status: "Pending" }
  });

  const { control, handleSubmit, reset, formState: { errors } } = form;

  const onSubmit = (values: TaskFormValues) => {
    editId !== null ? updateTask({ ...values, id: editId }) : addTask(values);
    toast.success(editId ? "Task updated!" : "Task created!");
    setShowForm(false);
    reset();
  };

  const confirmDelete = () => {
    if (taskToDelete !== null) deleteTask(taskToDelete);
    setTaskToDelete(null);
  };

  return (
    <div className="bg-gray-50/50 min-h-full p-4 md:p-6 text-left">
      <h1 className="text-2xl font-bold mb-6">Task Management</h1>
      
      <Card className="border-none shadow-sm">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 mb-6">
            <Input placeholder="Search tasks..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full sm:w-64 h-9" />
            <Select value={filterStatus} onValueChange={(value) => setFilterStatus(value ?? "All")}>
              <SelectTrigger className="w-full sm:w-40 h-9"><SelectValue placeholder="All Status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Status</SelectItem>
                <SelectItem value="Pending">Pending</SelectItem>
                <SelectItem value="In Progress">In Progress</SelectItem>
                <SelectItem value="Completed">Completed</SelectItem>
              </SelectContent>
            </Select>
            <Button onClick={() => { reset(); setEditId(null); setShowForm(true); }} className="h-9 w-full sm:ml-auto sm:w-auto">
              <Plus className="mr-2 h-4 w-4" /> Create Task
            </Button>
          </div>

          <div className="space-y-3 md:hidden">
            {tasks.filter((t: any) => (filterStatus === "All" || t.status === filterStatus) && (t.title.toLowerCase().includes(search.toLowerCase()) || t.code.toLowerCase().includes(search.toLowerCase()))).map((t: any) => (
              <Card key={t.id} className="border shadow-none">
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="font-semibold truncate">{t.title}</p><p className="text-sm text-muted-foreground">{t.code}</p></div><Badge className="shrink-0">{t.status}</Badge></div>
                  <div className="grid grid-cols-2 gap-3 text-sm"><div><p className="text-muted-foreground">Assigned to</p><p className="truncate">{t.assignedTo || t.employee || "Unassigned"}</p></div><div><p className="text-muted-foreground">Due date</p><p>{t.dueDate}</p></div><div><p className="text-muted-foreground">Priority</p><p>{t.priority}</p></div></div>
                  <div className="flex gap-2"><Button className="flex-1" variant="outline" size="sm" onClick={() => { setEditId(t.id); reset(t); setShowForm(true); }}><Edit2 className="mr-1.5 h-4 w-4" />Edit</Button><Button className="flex-1" variant="destructive" size="sm" onClick={() => setTaskToDelete(t.id)}><Trash2 className="mr-1.5 h-4 w-4" />Delete</Button></div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="hidden md:block border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Code</TableHead><TableHead>Title</TableHead><TableHead>Assigned To</TableHead><TableHead>Status</TableHead><TableHead>Priority</TableHead><TableHead>Due-Date</TableHead><TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tasks.filter((t: any) => (filterStatus === "All" || t.status === filterStatus) && (t.title.toLowerCase().includes(search.toLowerCase()) || t.code.toLowerCase().includes(search.toLowerCase()))).map((t: any) => (
                  <TableRow key={t.id}>
                    <TableCell>{t.code}</TableCell><TableCell>{t.title}</TableCell><TableCell>{t.assignedTo || t.employee || "Unassigned"}</TableCell>
                    <TableCell><Badge>{t.status}</Badge></TableCell>
                    <TableCell>{t.priority}</TableCell>
                    <TableCell>{t.dueDate}</TableCell> 
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" onClick={() => { setEditId(t.id); reset(t); setShowForm(true); }}><Edit2 className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="icon" onClick={() => setTaskToDelete(t.id)}><Trash2 className="h-4 w-4 text-red-600" /></Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editId ? "Edit" : "Create"} Task</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-4">
            
            {["code", "title", "dueDate"].map((field) => (
              <div key={field} className="space-y-1">
                <Label className="capitalize">{field === "code" ? "Task Code" : field}</Label>
                <Input type={field === "dueDate" ? "date" : "text"} {...form.register(field as any)} className={errors[field as keyof TaskFormValues] ? "border-red-500" : ""} />
                {errors[field as keyof TaskFormValues] && <p className="text-xs text-red-500">{errors[field as keyof TaskFormValues]?.message}</p>}
              </div>
            ))}

            <div className="space-y-1">
              <Label>Description</Label>
              <Textarea {...form.register("description")} className={errors.description ? "border-red-500" : ""} />
              {errors.description && <p className="text-xs text-red-500">{errors.description.message}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label>Assigned To</Label>
                <Controller name="assignedTo" control={control} render={({ field }) => (
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger className={errors.assignedTo ? "border-red-500" : ""}><SelectValue placeholder="Select" /></SelectTrigger>
                    <SelectContent>{employees.map((e: any) => <SelectItem key={e.id} value={e.name}>{e.name}</SelectItem>)}</SelectContent>
                  </Select>
                )} />
                {errors.assignedTo && <p className="text-xs text-red-500">{errors.assignedTo.message}</p>}
              </div>

              <div className="space-y-1">
                <Label>Priority</Label>
                <Controller name="priority" control={control} render={({ field }) => (
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                    <SelectContent><SelectItem value="Low">Low</SelectItem><SelectItem value="Medium">Medium</SelectItem><SelectItem value="High">High</SelectItem></SelectContent>
                  </Select>
                )} />
              </div>
            </div>

            {/* Added Status Select */}
            <div className="space-y-1">
              <Label>Status</Label>
              <Controller name="status" control={control} render={({ field }) => (
                <Select onValueChange={field.onChange} value={field.value}>
                  <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Pending">Pending</SelectItem>
                    <SelectItem value="In Progress">In Progress</SelectItem>
                    <SelectItem value="Completed">Completed</SelectItem>
                  </SelectContent>
                </Select>
              )} />
            </div>

            <DialogFooter><Button type="submit">Save Task</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={taskToDelete !== null} onOpenChange={(open) => { if (!open) setTaskToDelete(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete task?</AlertDialogTitle>
            <AlertDialogDescription>This action cannot be undone. The task will be permanently removed.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <Button variant="destructive" onClick={confirmDelete}>Delete</Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Task;
