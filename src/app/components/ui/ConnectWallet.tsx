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
            className="text-white px-4 py-2 rounded transition-colors"
            style={{ backgroundColor: '#5EC222' }}
            onMouseEnter={(e) => e.target.style.backgroundColor = '#46961B'}
            onMouseLeave={(e) => e.target.style.backgroundColor = '#5EC222'}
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
          className="text-white px-4 py-2 rounded transition-colors"
          style={{ backgroundColor: '#5EC222' }}
          onMouseEnter={(e) => e.target.style.backgroundColor = '#46961B'}
          onMouseLeave={(e) => e.target.style.backgroundColor = '#5EC222'}
        >
          Connect Wallet
        </button>
      )}
    </div>
  );
}
