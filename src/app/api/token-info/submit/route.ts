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
    const body = await request.json();

    // Validate required fields
    const requiredFields = [
      'token_address',
      'project_name',
      'logo_url',
      'description',
      'wallet_address',
      'amount',
      'currency',
      'txhash'
    ];

    for (const field of requiredFields) {
      if (!body[field]) {
        return NextResponse.json(
          { error: `Missing required field: ${field}` },
          { status: 400 }
        );
      }
    }

    // Validate amount (should be 0.5 SOL)
    if (body.amount !== 0.5) {
      return NextResponse.json(
        { error: 'Invalid payment amount. Required: 0.5 SOL' },
        { status: 400 }
      );
    }

    // Validate logo URL format
    if (!body.logo_url.match(/^https?:\/\/.+\.(jpg|jpeg|png|gif|webp)$/i)) {
      return NextResponse.json(
        { error: 'Invalid logo URL format. Must be a direct image link' },
        { status: 400 }
      );
    }

    // Validate description length
    if (body.description.length < 50 || body.description.length > 500) {
      return NextResponse.json(
        { error: 'Description must be between 50 and 500 characters' },
        { status: 400 }
      );
    }

    // Prepare data for backend
    const payload = {
      token_address: body.token_address,
      project_name: body.project_name,
      logo_url: body.logo_url,
      description: body.description,
      website: body.website || null,
      twitter: body.twitter || null,
      telegram: body.telegram || null,
      discord: body.discord || null,
      github: body.github || null,
      locked_wallets: body.locked_wallets || null,
      wallet_address: body.wallet_address,
      amount: body.amount,
      currency: body.currency,
      txhash: body.txhash,
      affiliate_uuid: body.affiliate_uuid || null,
      submission_timestamp: new Date().toISOString(),
      status: 'pending', // pending, processing, completed, rejected
    };

    console.log('Submitting enhanced token info:', payload);

    // Send to backend API
    const response = await axios.post(
      getServerApiUrl('token-info/submit'),
      payload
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
