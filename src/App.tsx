import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import LeadList, { type Lead } from "./components/LeadList";
import { Button } from "./components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./components/ui/dialog";

function App() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [emailError, setEmailError] = useState("");

  // Campos editáveis do dialog
  const [editEmail, setEditEmail] = useState("");
  const [editStatus, setEditStatus] = useState("");

  const queryClient = useQueryClient();

  const queryLeads = useQuery({
    queryKey: ["leads"],
    queryFn: async () => {
      const res = await fetch("http://localhost:3001/leads");
      return res.json();
    },
    placeholderData: [],
  });

  const updateLeadMutation = useMutation({
    mutationFn: async (data: { id: number; email: string; status: string }) => {
      const res = await fetch(`http://localhost:3001/leads/${data.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: data.email,
          status: data.status,
        }),
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["leads"] });
    },
  });

  const uniqueStatus = ["Novo", "Desqualificado", "Qualificado", "Em contato"];

  const filteredLeads = queryLeads?.data
    .filter(
      (lead: Lead) =>
        (lead.name.toLowerCase().includes(search.toLowerCase()) ||
          lead.company.toLowerCase().includes(search.toLowerCase())) &&
        (statusFilter === "" || lead.status === statusFilter)
    )
    .sort((a: Lead, b: Lead) =>
      sortOrder === "asc" ? a.score - b.score : b.score - a.score
    );

  function validateEmail(email: string) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  // Handler para abrir o dialog com dados do lead
  const handleRowClick = (lead: Lead) => {
    setSelectedLead(lead);
    setEditEmail(lead.email);
    setEditStatus(lead.status);
    setDialogOpen(true);
  };

  // Handler para salvar alterações (aqui só atualiza o estado local)
  const handleSave = async () => {
    if (!validateEmail(editEmail)) {
      setEmailError("Digite um email válido.");
      return;
    }

    setEmailError("");

    if (selectedLead) {
      await updateLeadMutation.mutateAsync({
        id: selectedLead.id,
        email: editEmail,
        status: editStatus,
      });

      queryClient.invalidateQueries({ queryKey: ["leads"] });

      setDialogOpen(false);
    }
  };

  return (
    <div className="flex flex-col overflow-x-auto justify-center mt-16 items-center">
      <div>
        <input
          type="text"
          placeholder="Buscar por nome ou empresa..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="mb-6 px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400 w-80"
        />

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400 flex-1"
        >
          <option value="">Todos os status</option>
          {uniqueStatus?.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>

        <select
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value as "asc" | "desc")}
          className="px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400 flex-1"
        >
          <option value="desc">Score decrescente</option>
          <option value="asc">Score crescente</option>
        </select>
      </div>

      <LeadList leads={filteredLeads} onRowClick={handleRowClick} />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar Lead</DialogTitle>
            <DialogDescription>
              Edite o status e o email do lead selecionado.
            </DialogDescription>
          </DialogHeader>

          {selectedLead && (
            <form
              className="flex flex-col gap-4 mt-4"
              onSubmit={(e) => {
                e.preventDefault();
                handleSave();
              }}
            >
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nome
                </label>
                <input
                  type="text"
                  value={selectedLead.name}
                  disabled
                  className="w-full px-3 py-2 border rounded bg-gray-100"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="w-full px-3 py-2 border rounded"
                />
                {emailError && (
                  <span className="text-red-500 text-xs mt-1">
                    {emailError}
                  </span>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status
                </label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value)}
                  className="w-full px-3 py-2 border rounded"
                >
                  {uniqueStatus.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end gap-2 mt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setDialogOpen(false)}
                >
                  Cancelar
                </Button>
                <Button type="submit">Salvar</Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default App;
