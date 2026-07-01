import Card from "@/components/ui/Card";
import Table, { type Column } from "@/components/ui/Table";
import Badge from "@/components/ui/Badge";

type User = {
  name: string;
  email: string;
  role: string;
  status: string;
};

const STATS = [
  { label: "Total Users", value: "2,420" },
  { label: "Active Orders", value: "148" },
  { label: "Revenue", value: "$12,480" },
  { label: "Pending", value: "23" },
];

const COLUMNS: Column<User>[] = [
  { key: "name", label: "Name" },
  { key: "email", label: "Email" },
  { key: "role", label: "Role" },
  {
    key: "status",
    label: "Status",
    render: (val) => (
      <Badge variant={val === "Active" ? "success" : "neutral"}>
        {String(val)}
      </Badge>
    ),
  },
];

const USERS: User[] = [
  { name: "Alice Chen", email: "alice@example.com", role: "Admin", status: "Active" },
  { name: "Bob Smith", email: "bob@example.com", role: "Editor", status: "Active" },
  { name: "Carol White", email: "carol@example.com", role: "Viewer", status: "Inactive" },
  { name: "Dan Brown", email: "dan@example.com", role: "Editor", status: "Active" },
];

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-foreground">Overview</h1>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {STATS.map((stat) => (
          <Card key={stat.label}>
            <p className="text-sm text-muted-foreground">{stat.label}</p>
            <p className="text-2xl font-semibold text-foreground mt-1">{stat.value}</p>
          </Card>
        ))}
      </div>

      <Card>
        <h2 className="text-sm font-medium text-foreground mb-4">Recent Users</h2>
        <Table columns={COLUMNS} data={USERS} />
      </Card>
    </div>
  );
}
