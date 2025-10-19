import json
import logging
from get_greetings import handle_get_greetings
from post_greetings import handle_post_greetings
from utils import create_response, create_error_response

# Configure logging
logger = logging.getLogger()
logger.setLevel(logging.INFO)

def lambda_handler(event, context):
    """
    Main Lambda router function for personalized greetings API
    Routes requests based on resource, path, and httpMethod
    """
    
    try:
        # Log the incoming event for debugging
        logger.info(f"Received event: {json.dumps(event)}")
        
        # Extract routing information
        http_method = event.get('httpMethod', '').upper()
        resource = event.get('resource', '')
        path = event.get('path', '')
        
        logger.info(f"Routing request: {http_method} {resource} {path}")
        
        # Add CORS headers to all responses
        cors_headers = {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Headers': 'Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token',
            'Access-Control-Allow-Methods': 'GET,POST,OPTIONS'
        }
        
        # Handle preflight OPTIONS requests
        if http_method == 'OPTIONS':
            return create_response(200, {'message': 'CORS preflight'}, cors_headers)
        
        # Route based on HTTP method and resource
        if http_method == 'GET' and '/agent-greeting' in resource:
            return handle_get_greetings(event, context, cors_headers)
            
        elif http_method == 'POST' and '/greetings' in resource:
            return handle_post_greetings(event, context, cors_headers)
            
        else:
            logger.warning(f"No route found for {http_method} {resource}")
            return create_error_response(
                404, 
                f"Route not found: {http_method} {resource}",
                cors_headers
            )
            
    except Exception as e:
        logger.error(f"Unexpected error in lambda_handler: {str(e)}")
        return create_error_response(
            500,
            "Internal server error",
            cors_headers if 'cors_headers' in locals() else {}
        ) 