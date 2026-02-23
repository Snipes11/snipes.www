import { NextResponse } from "next/server";
import axios from "axios";
import { getServerApiUrl } from "@/app/utils/apiConfig";
import { makeAuthenticatedRequest } from "@/app/utils/authHelper";

/**
 * Debug endpoint to troubleshoot backend connection
 * Access via: /api/debug-tickers
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const testBackend = searchParams.get('backend') === 'true';
  
  try {
    console.log('🔧 Debug endpoint called');
    
    const debugInfo: any = {
      timestamp: new Date().toISOString(),
      environment: {
        node_env: process.env.NODE_ENV,
        api_base_url: process.env.NEXT_PUBLIC_API_BASE_URL,
        network_mode: process.env.NEXT_PUBLIC_NETWORK_MODE
      },
      endpoints: {
        active_tickers: getServerApiUrl('active-tickers'),
        trending: getServerApiUrl('trending')
      }
    };
    
    if (testBackend) {
      console.log('🧪 Testing backend connection...');
      
      try {
        // Test authenticated request
        const response = await makeAuthenticatedRequest('GET', 'active-tickers');
        
        debugInfo.backend_test = {
          success: true,
          status: 'connected',
          data_structure: {
            has_data: !!response.data,
            data_type: typeof response.data,
            is_array: Array.isArray(response.data),
            data_keys: response.data ? Object.keys(response.data) : [],
            sample_ticker: null
          }
        };
        
        // Analyze returned data
        let tickers = response.data.data || response.data || [];
        if (Array.isArray(tickers) && tickers.length > 0) {
          debugInfo.backend_test.data_structure.ticker_count = tickers.length;
          
          // Analyze first ticker
          const sampleTicker = tickers[0];
          debugInfo.backend_test.data_structure.sample_ticker = {
            id: sampleTicker?.id,
            symbol: sampleTicker?.base_token?.symbol || sampleTicker?.symbol,
            category: sampleTicker?.category,
            has_category: !!sampleTicker?.category,
            all_keys: Object.keys(sampleTicker || {}),
            base_token_type: typeof sampleTicker?.base_token,
            base_token_parsed: typeof sampleTicker?.base_token === 'object'
          };
          
          // Category analysis
          const categoryCount = tickers.reduce((acc: any, ticker: any) => {
            const cat = ticker.category?.toLowerCase() || 'no_category';
            acc[cat] = (acc[cat] || 0) + 1;
            return acc;
          }, {});
          
          debugInfo.backend_test.category_analysis = {
            total_tokens: tickers.length,
            category_distribution: categoryCount,
            has_ai: categoryCount['ai'] > 0,
            has_meme: categoryCount['meme'] > 0,
            has_gamefi: categoryCount['gamefi'] > 0,
            has_blockchain: categoryCount['blockchain'] > 0,
            has_utility: categoryCount['utility'] > 0
          };
        } else {
          debugInfo.backend_test.data_structure.ticker_count = 0;
          debugInfo.backend_test.warning = 'No tickers returned from backend';
        }
        
      } catch (backendError: any) {
        debugInfo.backend_test = {
          success: false,
          status: 'error',
          error: {
            message: backendError.message,
            status: backendError.response?.status,
            data: backendError.response?.data
          }
        };
      }
    }
    
    // Frontend API test (without authentication)
    try {
      const frontendResponse = await axios.get(
        getServerApiUrl('active-tickers'),
        {
          headers: { 'Content-Type': 'application/json' },
          timeout: 5000
        }
      );
      
      debugInfo.frontend_api_test = {
        success: true,
        status: frontendResponse.status,
        data_available: !!frontendResponse.data
      };
    } catch (frontendError: any) {
      debugInfo.frontend_api_test = {
        success: false,
        error: frontendError.message,
        status: frontendError.response?.status
      };
    }
    
    return NextResponse.json({
      success: true,
      debug_info: debugInfo,
      recommendations: getRecommendations(debugInfo)
    }, { status: 200 });
    
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      error: error.message,
      debug_info: {
        timestamp: new Date().toISOString(),
        error_details: error
      }
    }, { status: 500 });
  }
}

function getRecommendations(debugInfo: any): string[] {
  const recommendations: string[] = [];
  
  if (!debugInfo.backend_test?.success) {
    recommendations.push('❌ Backend connection failed - check API_BASE_URL environment variable');
  } else if (debugInfo.backend_test?.data_structure?.ticker_count === 0) {
    recommendations.push('⚠️ Backend connected but no tickers returned - check backend data');
  } else {
    const categoryAnalysis = debugInfo.backend_test?.category_analysis;
    if (categoryAnalysis) {
      if (!categoryAnalysis.has_ai && !categoryAnalysis.has_meme) {
        recommendations.push('⚠️ No AI or Meme tokens found - verify category field in backend');
      }
      if (categoryAnalysis.category_distribution['no_category'] > 0) {
        recommendations.push(`⚠️ ${categoryAnalysis.category_distribution['no_category']} tokens without category - add category field to backend tokens`);
      }
    }
  }
  
  if (!debugInfo.frontend_api_test?.success) {
    recommendations.push('❌ Frontend API test failed - check network connectivity');
  }
  
  return recommendations;
}