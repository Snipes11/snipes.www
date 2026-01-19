import { Card } from "@material-tailwind/react";

import { Typography } from "@material-tailwind/react";

export default function SignIn() {
  return (
    <Card className="w-full max-w-md bg-foreground p-6 shadow-lg">
      <Typography className="text-center text-lg font-bold mb-4 text-white">
        Sign-in
      </Typography>
      <Typography className="text-center text-sm text-gray-200 mb-6">
        Sign-in to Ticker Booster to sync your settings, lists, and alerts
        across unlimited devices.
      </Typography>
      <div className="space-y-4">
        {/* @ts-expect-error msg */}
        <appkit-button className="w-full flex items-center justify-center" />
      </div>
    </Card>
  );
}
