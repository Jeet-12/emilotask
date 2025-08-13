module.exports = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Claim Management System API',
      version: '1.0.0',
      description: 'API for managing content creator claims and approvals',
    },
    servers: [
      {
        url: 'http://localhost:7000/api',
        description: 'Development server'
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'JWT Authorization header using the Bearer scheme. Example: "Authorization: Bearer {token}"'
        }
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            _id: {
              type: 'string',
              example: '5f8d0d55b54764421b7156da'
            },
            username: {
              type: 'string',
              example: 'johndoe'
            },
            email: {
              type: 'string',
              format: 'email',
              example: 'john@example.com'
            },
            role: {
              type: 'string',
              enum: ['user', 'account', 'admin'],
              example: 'user'
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              example: '2020-10-19T12:00:00Z'
            }
          }
        },
        Post: {
          type: 'object',
          properties: {
            _id: {
              type: 'string',
              example: '5f8d0d55b54764421b7156db'
            },
            creator: {
              $ref: '#/components/schemas/User'
            },
            content: {
              type: 'string',
              example: 'This is my first post!'
            },
            mediaUrl: {
              type: 'string',
              example: 'https://example.com/image.jpg'
            },
            views: {
              type: 'integer',
              example: 100
            },
            likes: {
              type: 'integer',
              example: 10
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              example: '2020-10-19T12:00:00Z'
            }
          }
        },
        ClaimPost: {
          type: 'object',
          properties: {
            postId: {
              type: 'string',
              example: '5f8d0d55b54764421b7156db'
            },
            views: {
              type: 'integer',
              example: 100
            },
            likes: {
              type: 'integer',
              example: 10
            },
            mediaProof: {
              type: 'string',
              example: 'https://example.com/proof.jpg'
            }
          }
        },
        Deduction: {
          type: 'object',
          properties: {
            _id: {
              type: 'string',
              example: '5f8d0d55b54764421b7156dc'
            },
            amount: {
              type: 'number',
              format: 'float',
              example: 5.50
            },
            reason: {
              type: 'string',
              example: 'Invalid view count proof'
            },
            status: {
              type: 'string',
              enum: ['pending', 'accepted', 'rejected'],
              example: 'pending'
            },
            createdBy: {
              $ref: '#/components/schemas/User'
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              example: '2020-10-19T12:00:00Z'
            }
          }
        },
        Claim: {
          type: 'object',
          properties: {
            _id: {
              type: 'string',
              example: '5f8d0d55b54764421b7156dd'
            },
            user: {
              $ref: '#/components/schemas/User'
            },
            posts: {
              type: 'array',
              items: {
                $ref: '#/components/schemas/ClaimPost'
              }
            },
            expectedEarnings: {
              type: 'number',
              format: 'float',
              example: 15.50
            },
            approvedEarnings: {
              type: 'number',
              format: 'float',
              example: 10.00
            },
            deductions: {
              type: 'array',
              items: {
                $ref: '#/components/schemas/Deduction'
              }
            },
            status: {
              type: 'string',
              enum: ['pending', 'deducted', 'confirmed', 'approved', 'rejected'],
              example: 'pending'
            },
            accountApprover: {
              $ref: '#/components/schemas/User'
            },
            adminApprover: {
              $ref: '#/components/schemas/User'
            },
            locked: {
              type: 'boolean',
              example: false
            },
            lockedBy: {
              $ref: '#/components/schemas/User'
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              example: '2020-10-19T12:00:00Z'
            }
          }
        },
        Report: {
          type: 'object',
          properties: {
            _id: {
              type: 'string',
              example: '5f8d0d55b54764421b7156de'
            },
            claim: {
              $ref: '#/components/schemas/Claim'
            },
            user: {
              $ref: '#/components/schemas/User'
            },
            approvedAmount: {
              type: 'number',
              format: 'float',
              example: 10.00
            },
            totalDeductions: {
              type: 'number',
              format: 'float',
              example: 5.50
            },
            accountApprover: {
              $ref: '#/components/schemas/User'
            },
            adminApprover: {
              $ref: '#/components/schemas/User'
            },
            finalizedAt: {
              type: 'string',
              format: 'date-time',
              example: '2020-10-19T12:00:00Z'
            }
          }
        },
        Error: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false
            },
            error: {
              type: 'string',
              example: 'Not authorized to access this route'
            }
          }
        },
        Pagination: {
          type: 'object',
          properties: {
            next: {
              type: 'object',
              properties: {
                page: {
                  type: 'integer',
                  example: 2
                },
                limit: {
                  type: 'integer',
                  example: 10
                }
              }
            },
            prev: {
              type: 'object',
              properties: {
                page: {
                  type: 'integer',
                  example: 1
                },
                limit: {
                  type: 'integer',
                  example: 10
                }
              }
            }
          }
        }
      },
      parameters: {
        idParam: {
          name: 'id',
          in: 'path',
          description: 'ID of the resource',
          required: true,
          schema: {
            type: 'string'
          }
        },
        pageParam: {
          name: 'page',
          in: 'query',
          description: 'Page number',
          schema: {
            type: 'integer',
            default: 1
          }
        },
        limitParam: {
          name: 'limit',
          in: 'query',
          description: 'Number of items per page',
          schema: {
            type: 'integer',
            default: 25
          }
        },
        sortParam: {
          name: 'sort',
          in: 'query',
          description: 'Sort by field (prefix with - for descending)',
          schema: {
            type: 'string',
            example: '-createdAt'
          }
        },
        statusParam: {
          name: 'status',
          in: 'query',
          description: 'Filter by status',
          schema: {
            type: 'string',
            enum: ['pending', 'deducted', 'confirmed', 'approved', 'rejected']
          }
        },
        hasDeductionsParam: {
          name: 'hasDeductions',
          in: 'query',
          description: 'Filter claims with deductions',
          schema: {
            type: 'boolean'
          }
        },
        minAmountParam: {
          name: 'minAmount',
          in: 'query',
          description: 'Minimum expected earnings',
          schema: {
            type: 'number',
            format: 'float'
          }
        },
        maxAmountParam: {
          name: 'maxAmount',
          in: 'query',
          description: 'Maximum expected earnings',
          schema: {
            type: 'number',
            format: 'float'
          }
        },
        startDateParam: {
          name: 'startDate',
          in: 'query',
          description: 'Start date for filtering (YYYY-MM-DD)',
          schema: {
            type: 'string',
            format: 'date'
          }
        },
        endDateParam: {
          name: 'endDate',
          in: 'query',
          description: 'End date for filtering (YYYY-MM-DD)',
          schema: {
            type: 'string',
            format: 'date'
          }
        }
      },
      responses: {
        UnauthorizedError: {
          description: 'Unauthorized',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error'
              }
            }
          }
        },
        NotFoundError: {
          description: 'Resource not found',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error'
              }
            }
          }
        },
        ValidationError: {
          description: 'Validation error',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: {
                    type: 'boolean',
                    example: false
                  },
                  errors: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        msg: {
                          type: 'string',
                          example: 'Invalid email'
                        },
                        param: {
                          type: 'string',
                          example: 'email'
                        },
                        location: {
                          type: 'string',
                          example: 'body'
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    security: [{
      bearerAuth: []
    }],
    tags: [
      {
        name: 'Auth',
        description: 'Authentication endpoints'
      },
      {
        name: 'Users',
        description: 'User management endpoints'
      },
      {
        name: 'Posts',
        description: 'Content post endpoints'
      },
      {
        name: 'Claims',
        description: 'Claim management endpoints'
      },
      {
        name: 'Reports',
        description: 'Settlement report endpoints'
      }
    ]
  },
  apis: ['./routes/*.js']
};