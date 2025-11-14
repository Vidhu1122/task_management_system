import React from "react";

interface Row {
  id: number;
  name: string;
  email: string;
  role: string;
}

const sampleData: Row[] = [
  { id: 1, name: "John Doe", email: "john@example.com", role: "Admin" },
  { id: 2, name: "Jane Smith", email: "jane@example.com", role: "Editor" },
  { id: 3, name: "Bob Johnson", email: "bob@example.com", role: "Viewer" },
];

const BasicTableOne: React.FC = () => {
  return (
    <div className="overflow-auto rounded-lg border border-gray-100 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50 dark:bg-white/[0.03]">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              ID
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Name
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Email
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Role
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 bg-white dark:divide-gray-800 dark:bg-transparent">
          {sampleData.map((row) => (
            <tr key={row.id} className="hover:bg-gray-50 dark:hover:bg-white/[0.02]">
              <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-700">{row.id}</td>
              <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-700">{row.name}</td>
              <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">{row.email}</td>
              <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-700">{row.role}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default BasicTableOne;
