async function handleEthereumTransaction(values: FormPayAdsInterface) {
  if (!walletProvider) {
    throw new Error("Ethereum provider not found.");
  }

  const provider = new ethers.BrowserProvider(walletProvider);
  const signer = await provider.getSigner(); // Récupère le wallet connecté

  if (balance && parseFloat(balance) < values.amount) {
    setAlert({
      message: "You do not have enough balance to pay for this ad",
      type: "error",
      open: true,
    });
    return;
  }

  try {
    const amountInWei = ethers.parseEther(values.amount.toString());

    // Import network config to get the correct wallet address
    const { getWalletAddress } = await import('./networkConfig');
    const recipientAddress = getWalletAddress('ethereum') || getWalletAddress('bsc');
    
    if (!recipientAddress) {
      throw new Error('Recipient wallet address not configured. Please check your .env.local file.');
    }

    const tx = await signer.sendTransaction({
      to: recipientAddress,
      value: amountInWei,
    });

    console.log("Transaction sent :", tx.hash);

    const response = await createAd({
      wallet_address: address,
      chain_id: values.chain_id,
      pair_address: tx.hash,
      amount: Number(values.amount),
      currency: values.currency,
      placement_type: values.placement_type,
      end_timestamp: new Date(Number(values.end_timestamp)).toISOString(),
      title: values.title,
      description: values.description,
      image_url: values.image_url,
      target_url: values.target_url,
      txhash: tx.hash,
    });

    if (response.status === 200) {
      setAlert({
        message: "Transaction sent! Waiting for confirmation...",
        type: "success",
        open: true,
      });

      formik.resetForm();
    } else {
      setAlert({
        message: "Payment failed!",
        type: "error",
        open: true,
      });
    }

    // setAlert({
    //   message: "Transaction sent! Waiting for confirmation...",
    //   type: "success",
    //   open: true,
    // });

    //await new Promise((resolve) => setTimeout(resolve, 60000));

    // Attendre la confirmation
    //const receipt = await tx.wait();
    //console.log("Transaction confirmed :", tx.hash);

    // if (receipt.status === 1) {
    //   const response = await createAd({
    //     wallet_address: address,
    //     chain_id: values.chain_id,
    //     pair_address: tx.hash,
    //     amount: Number(values.amount),
    //     currency: values.currency,
    //     placement_type: values.placement_type,
    //     end_timestamp: new Date(Number(values.end_timestamp)).toISOString(),
    //     title: values.title,
    //     description: values.description,
    //     image_url: values.image_url,
    //     target_url: values.target_url,
    //     txhash: values.txhash,
    //   });

    //   if (response.status === 200) {
    //     setAlert({
    //       message: "Payment successful!",
    //       type: "success",
    //       open: true,
    //     });

    //     formik.resetForm();
    //   } else {
    //     setAlert({
    //       message: "Payment failed!",
    //       type: "error",
    //       open: true,
    //     });
    //   }
    // } else {
    //   setAlert({
    //     message: "Transaction failed!",
    //     type: "error",
    //     open: true,
    //   });
    // }
  } catch (error) {
    if (
      error.code === "ACTION_REJECTED" ||
      error.code === 4001 ||
      error?.error?.code === 4001
    ) {
      setAlert({
        message: "You have cancelled the transaction.",
        type: "error",
        open: true,
      });
    } else {
      setAlert({
        message: "An error occurred during the transaction.",
        type: "error",
        open: true,
      });
    }
  }
}
