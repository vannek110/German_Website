import swaggerJSDoc from 'swagger-jsdoc';

const options: swaggerJSDoc.Options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'German LMS API Documentation',
            version: '1.0.0',
            description: 'Comprehensive API documentation for the German Learning Management System and Flashcard platform.',
            contact: {
                name: 'Antigravity AI Support',
            },
        },
        servers: [
            {
                url: 'http://localhost:8086',
                description: 'Development server',
            },
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                },
            },
        },
        security: [
            {
                bearerAuth: [],
            },
        ],
    },
    // Path to the API docs (all files in routes and models)
    apis: ['./src/routes/*.ts', './src/models/*.ts'],
};

const swaggerSpec = swaggerJSDoc(options);

export default swaggerSpec;
