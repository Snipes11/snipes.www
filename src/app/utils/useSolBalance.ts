const getSolBalance = async () => {
  if (isConnected && !walletProvider) {
    setAlert({
      message:
        "Solana provider not found. Please install Phantom or another wallet.",
      type: "error",
      open: true,
    });
    return;
  }

  const balance = await connection?.getBalance(walletProvider.publicKey);
  setBalance(balance.toString());
};
