const getEthBalance = async () => {
  if (isConnected && !walletProvider) {
    setAlert({
      message:
        "Ethereum provider not found. Please install MetaMask or another wallet.",
      type: "error",
      open: true,
    });
    return;
  }

  if (isConnected) {
    const provider = new ethers.BrowserProvider(walletProvider);

    try {
      const balanceInWei = await provider.getBalance(address);
      const balanceInEth = ethers.formatUnits(balanceInWei, 18); // 18 decimals for ETH

      setBalance(balanceInEth);
    } catch (error) {
      setAlert({
        message: "Error fetching balance:",
        type: "error",
        open: true,
      });
    }
  }
};
