export type Lead = {
  id: number;
  name: string;
  company: string;
  email: string;
  source: string;
  score: number;
  status: string;
};

type LeadListProps = {
  leads: Lead[];
  onRowClick?: (lead: Lead) => void;
};

const LeadList = ({ leads, onRowClick }: LeadListProps) => {
  return (
    <table className="border border-gray-200 rounded-lg shadow-sm bg-white overflow-hidden mt-4">
      <thead>
        <tr className="bg-gray-100">
          <th className="px-4 py-2 text-left font-semibold text-gray-700">
            Name
          </th>
          <th className="px-4 py-2 text-left font-semibold text-gray-700">
            Company
          </th>
          <th className="px-4 py-2 text-left font-semibold text-gray-700">
            Email
          </th>
          <th className="px-4 py-2 text-left font-semibold text-gray-700">
            Source
          </th>
          <th className="px-4 py-2 text-left font-semibold text-gray-700">
            Score
          </th>
          <th className="px-4 py-2 text-left font-semibold text-gray-700">
            Status
          </th>
        </tr>
      </thead>
      <tbody>
        {leads.map((lead, idx) => (
          <tr
            key={lead.id}
            className={
              idx % 2 === 0
                ? "bg-white text-gray-700"
                : "bg-gray-50 text-gray-700"
            }
            onClick={() => onRowClick && onRowClick(lead)}
          >
            <td className="px-4 py-2 border-b">{lead.name}</td>
            <td className="px-4 py-2 border-b">{lead.company}</td>
            <td className="px-4 py-2 border-b">{lead.email}</td>
            <td className="px-4 py-2 border-b">{lead.source}</td>
            <td className="px-4 py-2 border-b">{lead.score}</td>
            <td className="px-4 py-2 border-b">{lead.status}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

export default LeadList;
