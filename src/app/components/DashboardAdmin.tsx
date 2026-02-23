"use client";
import React, { useState } from "react";
import {
  Button,
  Select,
  Option,
  Typography,
  Input,
} from "@material-tailwind/react";
import { format } from "date-fns";
import { IoDownload } from "react-icons/io5";
import { ModalTxidConfirmation } from "./ui/admin/ModalTxidConfirmation";

// Simuler les paiements reçus en SOL
const payments = [
  { id: 1, amount: 2.5, date: "2024-02-10", wallet: "SolanaWallet123" },
  { id: 2, amount: 1.2, date: "2024-02-05", wallet: "SolanaWallet456" },
  { id: 3, amount: 5.0, date: "2024-01-22", wallet: "SolanaWallet789" },
  { id: 4, amount: 3.8, date: "2024-01-15", wallet: "SolanaWallet101" },
];

export default function AdminDashboard() {
  const [filter, setFilter] = useState<string>("all");
  const [txid, setTxId] = useState<string>("");
  const [open, setOpen] = useState<boolean>(false);

  // Filtrer les paiements en fonction du mois sélectionné
  const filterPayments = () => {
    const now = new Date();
    return payments.filter((p) => {
      const paymentDate = new Date(p.date);
      if (filter === "thisMonth") {
        return (
          paymentDate.getMonth() === now.getMonth() &&
          paymentDate.getFullYear() === now.getFullYear()
        );
      }
      if (filter === "lastMonth") {
        return (
          paymentDate.getMonth() === now.getMonth() - 1 &&
          paymentDate.getFullYear() === now.getFullYear()
        );
      }
      return true; // Affiche tous les paiements par défaut
    });
  };

  const filteredPayments = filterPayments();

  // Générer et télécharger le fichier CSV
  const exportToCSV = () => {
    const csvContent =
      "data:text/csv;charset=utf-8," +
      ["Date,Amount (SOL),Wallet"].join(",") +
      "\n" +
      filteredPayments
        .map((p) => `${p.date},${p.amount},${p.wallet}`)
        .join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.href = encodedUri;
    link.download = "solana_payments.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="p-6 bg-gray-900 min-h-screen text-white">
      <Typography variant="h3" className="text-center mb-6" style={{ color: '#5EC222' }}>
        Admin Dashboard
      </Typography>

      {/* Filtre par mois */}
      <div className="mb-6 flex justify-center">
        <Select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          label="Filter by month"
        >
          <Option value="all">All</Option>
          <Option value="thisMonth">This Month</Option>
          <Option value="lastMonth">Last Month</Option>
        </Select>
      </div>

      {/* Liste des paiements */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredPayments.map((payment) => (
          <div
            key={payment.id}
            className="bg-gray-800 shadow-md p-4 rounded-lg"
          >
            <Typography variant="h6">
              {format(new Date(payment.date), "dd MMM yyyy")}
            </Typography>
            <p className="text-sm text-gray-400">
              Amount: {payment.amount} SOL
            </p>
            <p className="text-xs text-gray-500 truncate">
              Wallet: {payment.wallet}
            </p>
          </div>
        ))}
      </div>

      {/* Bouton d'export en CSV */}
      <div className="mt-8 flex justify-center">
        <Button
          onClick={exportToCSV}
          className="flex items-center px-6 py-2 font-bold"
          style={{ backgroundColor: '#5EC222', color: 'white' }}
          onMouseEnter={(e) => (e.target as HTMLElement).style.backgroundColor = '#46961B'}
          onMouseLeave={(e) => (e.target as HTMLElement).style.backgroundColor = '#5EC222'}
        >
          <IoDownload className="mr-2" />
          Export to CSV
        </Button>
      </div>

      {/* Form to send txid */}
      <div className="mt-6 mb-6 flex justify-center relative">
        <Input
          type="text"
          label="Past txid here..."
          value={txid}
          onChange={(e) => setTxId(e.target.value)}
          className="pr-20"
          color="white"
          containerProps={{
            className: "min-w-0",
          }}
        />
        <Button
          size="sm"
          color="green"
          disabled={!txid}
          className="!absolute right-1 top-1 rounded"
          onClick={() => setOpen(true)}
          variant="gradient"
        >
          Send txid
        </Button>
        <ModalTxidConfirmation open={open} setOpen={setOpen} txid={txid} />
      </div>
    </div>
  );
}
