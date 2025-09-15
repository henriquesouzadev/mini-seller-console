import { useQueryClient } from "@tanstack/react-query";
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
import { getFromLocalStorage } from "./helpers/getFromLocalStorage";
import { saveToLocalStorage } from "./helpers/saveToLocalStorage";
import { uniqueStatus } from "./helpers/uniqueStatus";
import { validateEmail } from "./helpers/validateEmail";
import { useFetchLeads } from "./hooks/useFetchWithDelay";

function App() {
  const queryClient = useQueryClient();

  const localStorageStatusFilter = getFromLocalStorage<string>("statusFilter");
  const localStorageScoreOrder = getFromLocalStorage<string>("scoreOrder");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState(
    localStorageStatusFilter || ""
  );
  const [sortOrder, setSortOrder] = useState(localStorageScoreOrder || "asc");
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [emailError, setEmailError] = useState("");

  // Campos editáveis do dialog
  const [editEmail, setEditEmail] = useState("");
  const [editStatus, setEditStatus] = useState("");

  const { query: queryLeads, mutation: mutationLeads } = useFetchLeads();

  const filteredLeads = (queryLeads?.data ?? [])
    .filter(
      (lead: Lead) =>
        (lead.name.toLowerCase().includes(search.toLowerCase()) ||
          lead.company.toLowerCase().includes(search.toLowerCase())) &&
        (statusFilter === "" || lead.status === statusFilter)
    )
    .sort((a: Lead, b: Lead) =>
      sortOrder === "asc" ? a.score - b.score : b.score - a.score
    );

  const handleChangeSortOrder = (e: React.ChangeEvent<HTMLSelectElement>) => {
    saveToLocalStorage("scoreOrder", e.target.value);
    setSortOrder(e.target.value);
  };

  const handleChangeStatusFilter = (
    e: React.ChangeEvent<HTMLSelectElement>
  ) => {
    saveToLocalStorage("statusFilter", e.target.value);
    setStatusFilter(e.target.value);
  };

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
      await mutationLeads.mutateAsync({
        id: selectedLead.id,
        email: editEmail,
        status: editStatus,
      });

      queryClient.invalidateQueries({ queryKey: ["leads"] });

      setDialogOpen(false);
    }
  };

  return (
    <div className="flex flex-col min-h-dvh overflow-x-auto items-center bg-gray-300">
      <div className="flex flex-col max-w-[1140px] my-16">
        <div className="flex w-full h-[40px] gap-3">
          <input
            type="text"
            placeholder="Search by name or company..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="px-4 py-2 bg-white border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400 w-80"
          />

          <select
            value={statusFilter}
            onChange={handleChangeStatusFilter}
            className="px-4 py-2 bg-white border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400 flex-1"
          >
            <option value="">All status</option>
            {uniqueStatus?.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>

          <select
            value={sortOrder}
            onChange={handleChangeSortOrder}
            className="px-4 py-2 bg-white border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400 flex-1"
          >
            <option value="desc">Ascending score</option>
            <option value="asc">Descending Score</option>
          </select>
        </div>

        {queryLeads.isFetching && (
          <div className="mt-10 text-gray-500">Loading leads...</div>
        )}

        {!queryLeads.isFetching && queryLeads.data && (
          <LeadList leads={filteredLeads} onRowClick={handleRowClick} />
        )}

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
    </div>
  );
}

export default App;
