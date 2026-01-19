import { useAppKit, useAppKitAccount, useAppKitNetwork } from "@reown/appkit/react";

export default function ConnectWallet() {
  const { open } = useAppKit();
  const { isConnected, address } = useAppKitAccount();
  const { chainId } = useAppKitNetwork();

  return (
    <div className="flex gap-2">
      {isConnected ? (
        <>
          <div className="text-sm text-gray-400">
            Connected: {address?.slice(0, 6)}...{address?.slice(-4)}
          </div>
          <button
            onClick={() => open({ view: 'Account' })}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
          >
            Account
          </button>
          <button
            onClick={() => open({ view: 'Networks' })}
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded"
          >
            Network: {chainId}
          </button>
        </>
      ) : (
        <button
          onClick={() => open()}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
        >
          Connect Wallet
        </button>
      )}
    </div>
  );
}
