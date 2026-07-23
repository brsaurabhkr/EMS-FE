import { zodResolver } from "@hookform/resolvers/zod";
import { Edit2, Plus, Search, Trash2 } from "lucide-react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import * as z from "zod";
import { useEmployeeStore } from "../../store/employeeStore";

// Shadcn UI Imports
import { toast } from "sonner";
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "../../components/ui/alert-dialog";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import { Card, CardContent } from "../../components/ui/card";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "../../components/ui/modal";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../components/ui/table";

// 1. Zod Schema
const employeeSchema = z.object({
  code: z.string().min(1, "Code is required."),
  name: z.string().min(2, "Name must be at least 2 characters."),
  designation: z.string().min(1, "Please select a designation."),
  email: z.string().email("Invalid email address."),
  mobile: z.string().min(10, "Mobile must be at least 10 digits."),
  status: z.enum(["Active", "Inactive"]),
});

type EmployeeFormValues = z.infer<typeof employeeSchema>;

const designationOptions = ["Admin", "HR", "Nurse", "Caregiver", "Housekeeping", "Receptionist"];

const Employee = () => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [editId, setEditId] = useState<number | null>(null);
  const [employeeToDelete, setEmployeeToDelete] = useState<number | null>(null);
  const { employees, addEmployee, updateEmployee, deleteEmployee } = useEmployeeStore();

  const { register, handleSubmit, reset, control, setError, formState: { errors } } = useForm<EmployeeFormValues>({
    resolver: zodResolver(employeeSchema),
    defaultValues: { code: "", name: "", designation: "", email: "", mobile: "", status: "Active" },
  });

  const handleOpenAddModal = () => {
    reset({ code: "", name: "", designation: "", email: "", mobile: "", status: "Active" });
    setEditId(null);
    setIsDialogOpen(true);
  };

  const handleEdit = (item: any) => {
    setEditId(item.id);
    reset(item);
    setIsDialogOpen(true);
  };

  const onSubmit = (data: EmployeeFormValues) => {
    const exists = employees.some((item: any) => item.code.toLowerCase() === data.code.toLowerCase() && item.id !== editId);
    if (exists) {
      setError("code", { type: "manual", message: "This employee code already exists!" });
      toast.error("Error", { description: "Code already exists!" });
      return;
    }

    if (editId !== null) {
      updateEmployee({ ...data, id: editId });
      toast.success("Success", { description: "Employee updated successfully." });
    } else {
      addEmployee(data);
      toast.success("Success", { description: "Employee added successfully." });
    }
    setIsDialogOpen(false);
  };

  const filteredData = employees.filter((item: any) => 
    item.name.toLowerCase().includes(search.toLowerCase()) || item.code.toLowerCase().includes(search.toLowerCase())
  );

  const confirmDelete = () => {
    if (employeeToDelete !== null) deleteEmployee(employeeToDelete);
    setEmployeeToDelete(null);
  };

  return (
    <div className="bg-gray-50/50 min-h-full p-4 md:p-6 text-left">
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-gray-900">Employee Management</h1>
      </div>

      <Card className="border-none shadow-sm">
        <CardContent className="p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input placeholder="Search employees..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
            </div>
            <Button onClick={handleOpenAddModal} className="w-full sm:w-auto">
              <Plus className="mr-2 h-4 w-4" /> Add Employee
            </Button>
          </div>

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader><DialogTitle>{editId !== null ? "Edit Employee" : "Add Employee"}</DialogTitle></DialogHeader>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-4">
                {["code", "name", "email", "mobile"].map((field) => (
                  <div key={field} className="space-y-1">
                    <Label className="capitalize">{field}</Label>
                    <Input {...register(field as any)} className={errors[field as keyof EmployeeFormValues] ? "border-red-500" : ""} />
                    {errors[field as keyof EmployeeFormValues] && <p className="text-red-500 text-xs">{errors[field as keyof EmployeeFormValues]?.message}</p>}
                  </div>
                ))}
                
                <div className="space-y-1">
                  <Label>Designation</Label>
                  <Controller name="designation" control={control} render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger className={errors.designation ? "border-red-500" : ""}><SelectValue placeholder="Select" /></SelectTrigger>
                      <SelectContent>{designationOptions.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
                    </Select>
                  )} />
                  {errors.designation && <p className="text-red-500 text-xs">{errors.designation.message}</p>}
                </div>

                <div className="space-y-1">
                  <Label>Status</Label>
                  <Controller name="status" control={control} render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger><SelectValue placeholder="Status" /></SelectTrigger>
                      <SelectContent><SelectItem value="Active">Active</SelectItem><SelectItem value="Inactive">Inactive</SelectItem></SelectContent>
                    </Select>
                  )} />
                </div>

                <DialogFooter><Button type="submit">{editId !== null ? "Update" : "Save"}</Button></DialogFooter>
              </form>
            </DialogContent>
          </Dialog>

          <div className="space-y-3 md:hidden">
            {filteredData.map((emp: any) => (
              <Card key={emp.id} className="border shadow-none">
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold truncate">{emp.name}</p>
                      <p className="text-sm text-muted-foreground">{emp.code}</p>
                    </div>
                    <Badge className="shrink-0" variant={emp.status === "Active" ? "default" : "secondary"}>{emp.status}</Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div><p className="text-muted-foreground">Designation</p><p className="truncate">{emp.designation}</p></div>
                    <div><p className="text-muted-foreground">Mobile</p><p className="truncate">{emp.mobile}</p></div>
                  </div>
                  <p className="truncate text-sm text-muted-foreground">{emp.email}</p>
                  <div className="flex gap-2">
                    <Button className="flex-1" variant="outline" size="sm" onClick={() => handleEdit(emp)}><Edit2 className="mr-1.5 h-4 w-4" />Edit</Button>
                    <Button className="flex-1" variant="destructive" size="sm" onClick={() => setEmployeeToDelete(emp.id)}><Trash2 className="mr-1.5 h-4 w-4" />Delete</Button>
                  </div>
                </CardContent>
              </Card>
            ))}
            {filteredData.length === 0 && <p className="py-6 text-center text-sm text-muted-foreground">No employees found.</p>}
          </div>

          <div className="hidden md:block border rounded-lg">
            <Table>
              <TableHeader className="bg-gray-50/50">
                <TableRow>
                  <TableHead>Code</TableHead><TableHead>Name</TableHead><TableHead>Designation</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredData.map((emp: any) => (
                  <TableRow key={emp.id}>
                    <TableCell >{emp.code}</TableCell>
                    <TableCell>{emp.name}</TableCell><TableCell>{emp.designation}</TableCell>
                    <TableCell><Badge variant={emp.status === "Active" ? "default" : "secondary"}>{emp.status}</Badge></TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" onClick={() => handleEdit(emp)}><Edit2 className="h-4 w-4 text-blue-600" /></Button>
                      <Button variant="ghost" size="icon" onClick={() => setEmployeeToDelete(emp.id)}><Trash2 className="h-4 w-4 text-red-600" /></Button>
                    </TableCell>
                  </TableRow>
                ))}
                {filteredData.length === 0 && <TableRow><TableCell colSpan={5} className="h-24 text-center text-muted-foreground">No employees found.</TableCell></TableRow>}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <AlertDialog open={employeeToDelete !== null} onOpenChange={(open) => { if (!open) setEmployeeToDelete(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete employee?</AlertDialogTitle>
            <AlertDialogDescription>This action cannot be undone. The employee will be permanently removed.</AlertDialogDescription>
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

export default Employee;
