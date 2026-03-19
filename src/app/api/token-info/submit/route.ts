import axios from "axios";
import { NextRequest, NextResponse } from "next/server";
import { getServerApiUrl } from "@/app/utils/apiConfig";

/**
 * Enhanced Token Info Submission API
 * POST /api/token-info/submit
 * 
 * Submits token information for enhanced listing with logo, socials, and locked wallets
 */

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();

    const get = (key: string) => formData.get(key) as string | null;

    const token_address  = get('token_address');
    const description    = get('description');
    const wallet_address = get('wallet_address');
    const amount         = get('amount');
    const currency       = get('currency');
    const txhash         = get('txhash');

    // Validate required fields
    const requiredFields: Record<string, string | null> = {
      token_address,
      description,
      wallet_address,
      amount,
      currency,
      txhash,
    };

    for (const [field, value] of Object.entries(requiredFields)) {
      if (!value) {
        return NextResponse.json(
          { error: `Missing required field: ${field}` },
          { status: 400 }
        );
      }
    }

    // Validate amount (should be 0.5 SOL)
    if (parseFloat(amount!) !== 0.5) {
      return NextResponse.json(
        { error: 'Invalid payment amount. Required: 0.5 SOL' },
        { status: 400 }
      );
    }

    // Validate description length
    if (description!.length < 10 || description!.length > 500) {
      return NextResponse.json(
        { error: 'Description must be between 10 and 500 characters' },
        { status: 400 }
      );
    }

    // Forward entire form data to backend (includes files)
    const backendForm = new FormData();
    for (const [key, value] of formData.entries()) {
      backendForm.append(key, value as any);
    }
    backendForm.set('submission_timestamp', new Date().toISOString());
    backendForm.set('status', 'pending');

    console.log('Submitting enhanced token info for:', token_address);

    // Send to backend API
    const response = await axios.post(
      getServerApiUrl('token-info/submit'),
      backendForm,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );

    console.log('Backend response:', response.data);

    if (response.status === 200) {
      return NextResponse.json({
        success: true,
        message: 'Token info submitted successfully',
        data: response.data
      });
    } else {
      throw new Error('Failed to submit token info to backend');
    }

  } catch (error: any) {
    console.error('Token info submission error:', error);

    // Handle backend errors
    if (error.response?.data?.error) {
      return NextResponse.json(
        { error: error.response.data.error },
        { status: error.response.status || 500 }
      );
    }

    // Handle validation errors
    if (error.message) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      );
    }

    // Generic error
    return NextResponse.json(
      { error: 'Failed to submit token info. Please try again.' },
      { status: 500 }
    );
  }
}

// GET endpoint to check submission status
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const token_address = searchParams.get('token_address');
    const wallet_address = searchParams.get('wallet_address');

    if (!token_address || !wallet_address) {
      return NextResponse.json(
        { error: 'Missing token_address or wallet_address parameter' },
        { status: 400 }
      );
    }

    // Query backend for submission status
    const response = await axios.get(
      getServerApiUrl(`token-info/status?token_address=${token_address}&wallet_address=${wallet_address}`)
    );

    return NextResponse.json({
      success: true,
      data: response.data
    });

  } catch (error: any) {
    console.error('Status check error:', error);
    
    return NextResponse.json(
      { 
        error: error.response?.data?.error || 'Failed to check submission status',
        success: false
      },
      { status: error.response?.status || 500 }
    );
  }
}
