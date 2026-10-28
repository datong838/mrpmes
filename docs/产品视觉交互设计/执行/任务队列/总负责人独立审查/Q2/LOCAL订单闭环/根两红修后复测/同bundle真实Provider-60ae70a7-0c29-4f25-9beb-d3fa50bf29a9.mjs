var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/Q2/LOCAL订单闭环/根两红修后复测/原字节/docs/产品视觉交互设计/交互原型/src/domains/salesOrders/orderDraftSessionModel.js
var orderDraftSessionModel_exports = {};
__export(orderDraftSessionModel_exports, {
  confirmOrderDraft: () => confirmOrderDraft,
  createOrderSourceContext: () => createOrderSourceContext,
  inspectOrderDraft: () => inspectOrderDraft,
  markOrderSourcesRead: () => markOrderSourcesRead,
  orderDraftBodyErrors: () => orderDraftBodyErrors,
  orderDraftKinds: () => orderDraftKinds,
  readOrderFixed: () => readOrderFixed,
  readOrderOriginal: () => readOrderOriginal,
  readOrderSources: () => readOrderSources,
  refreshOrderDraft: () => refreshOrderDraft,
  setOrderDraftAuthority: () => setOrderDraftAuthority,
  setOrderSourceScene: () => setOrderSourceScene,
  startOrderDraft: () => startOrderDraft,
  submitOrderDraft: () => submitOrderDraft,
  updateOrderDraft: () => updateOrderDraft
});

// docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/Q2/LOCAL订单闭环/根两红修后复测/原字节/docs/产品视觉交互设计/交互原型/src/domains/salesOrders/orderDraftContractCatalog.json
var orderDraftContractCatalog_default = {
  revision: "P07.03-order-drafts.local.1",
  readingCatalog: {
    path: "docs/\u4EA7\u54C1\u89C6\u89C9\u4EA4\u4E92\u8BBE\u8BA1/\u6267\u884C/\u4EFB\u52A1\u961F\u5217/Q2/P07.03/\u8BA2\u5355\u4E24\u8EAB\u4EFD\u5B8C\u6574\u539F\u4EF6\u63A5\u7EED/orderDraftReadingCatalog.json",
    sha256: "bb2a6535c97ad84e202b8e7109e3d1b0d28d1ab2ecffe9f6934f28a42e1e8bfa"
  },
  identities: {
    create: {
      command: "order.createDraft",
      unit: "UNIT515-3954370f65089a82b9c6284b",
      av: "AV458-53d3d83c9e24a2dc23dc",
      roles: {
        pureBusiness: {
          path: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U21\u5B8C\u6574\u5951\u7EA6/chain436/contracts/business.order.createDraft.schema.json",
          pointer: "",
          sha256: "49f4e2e7c9a0bef8da4cfda6f8fd1838892ac2fc1653e69ac26b8dceed2d4e9e",
          schema: {
            type: "object",
            additionalProperties: false,
            properties: {
              schemaVersion: {
                const: "chain436-business.1"
              },
              tenantId: {
                type: "string",
                format: "uuid"
              },
              actorId: {
                type: "string",
                format: "uuid"
              },
              entryCode: {
                const: "order.createDraft"
              },
              wireVersion: {
                const: "u22-sales-engineering-plan.design.1"
              },
              business: {
                type: "object",
                additionalProperties: false,
                properties: {
                  businessDate: {
                    type: "string",
                    format: "date",
                    description: "\u4E3B\u4F53\u7ECF\u8425\u65E5\u5386\u4E1A\u52A1\u65E5\uFF1B\u4E0D\u4F1A\u51B3\u5B9Acreated_at\u5206\u533A"
                  },
                  reason: {
                    type: "string",
                    minLength: 1,
                    maxLength: 2e3,
                    description: "\u539F\u56E0\uFF1B\u5BA1\u6279\u548C\u5BA1\u8BA1\u7528\u9014"
                  },
                  payload: {
                    type: "object",
                    additionalProperties: false,
                    properties: {
                      legalEntity: {
                        type: "object",
                        additionalProperties: false,
                        properties: {
                          id: {
                            type: "string",
                            format: "uuid",
                            description: "\u4E1A\u52A1\u5BF9\u8C61ID"
                          },
                          expectedVersion: {
                            type: "string",
                            minLength: 1,
                            maxLength: 19,
                            pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                            description: "\u8BFB\u53D6\u65F6\u5BF9\u8C61\u7248\u672C\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                          }
                        },
                        required: [
                          "id",
                          "expectedVersion"
                        ]
                      },
                      site: {
                        type: "object",
                        additionalProperties: false,
                        properties: {
                          id: {
                            type: "string",
                            format: "uuid",
                            description: "\u4E1A\u52A1\u5BF9\u8C61ID"
                          },
                          expectedVersion: {
                            type: "string",
                            minLength: 1,
                            maxLength: 19,
                            pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                            description: "\u8BFB\u53D6\u65F6\u5BF9\u8C61\u7248\u672C\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                          }
                        },
                        required: [
                          "id",
                          "expectedVersion"
                        ]
                      },
                      customer: {
                        type: "object",
                        additionalProperties: false,
                        properties: {
                          id: {
                            type: "string",
                            format: "uuid",
                            description: "\u4E1A\u52A1\u5BF9\u8C61ID"
                          },
                          expectedVersion: {
                            type: "string",
                            minLength: 1,
                            maxLength: 19,
                            pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                            description: "\u8BFB\u53D6\u65F6\u5BF9\u8C61\u7248\u672C\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                          }
                        },
                        required: [
                          "id",
                          "expectedVersion"
                        ]
                      },
                      customerOrderNo: {
                        type: "string",
                        minLength: 1,
                        maxLength: 2e3,
                        description: "\u5BA2\u6237\u6765\u6E90\u53F7"
                      },
                      orderedOn: {
                        type: "string",
                        format: "date",
                        description: "\u5BA2\u6237\u8BA2\u5355\u65E5\u671F"
                      },
                      currencyCode: {
                        type: "string",
                        pattern: "^[A-Z]{3}$",
                        description: "\u5DF2\u542F\u7528\u8D27\u5E01\u4EE3\u7801\uFF0C\u4E0D\u6309\u6D4F\u89C8\u5668\u8BED\u8A00\u731C\u5E01\u79CD"
                      },
                      lines: {
                        type: "array",
                        minItems: 1,
                        maxItems: 500,
                        items: {
                          type: "object",
                          additionalProperties: false,
                          properties: {
                            clientLineKey: {
                              type: "string",
                              minLength: 1,
                              maxLength: 2e3,
                              description: "\u7A33\u5B9A\u8349\u7A3F\u884C\u952E\uFF0C\u91CD\u590D\u62D2\u7EDD"
                            },
                            item: {
                              type: "object",
                              additionalProperties: false,
                              properties: {
                                id: {
                                  type: "string",
                                  format: "uuid",
                                  description: "\u4E1A\u52A1\u5BF9\u8C61ID"
                                },
                                expectedVersion: {
                                  type: "string",
                                  minLength: 1,
                                  maxLength: 19,
                                  pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                                  description: "\u8BFB\u53D6\u65F6\u5BF9\u8C61\u7248\u672C\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                                }
                              },
                              required: [
                                "id",
                                "expectedVersion"
                              ]
                            },
                            specRevision: {
                              type: "object",
                              additionalProperties: false,
                              properties: {
                                id: {
                                  type: "string",
                                  format: "uuid",
                                  description: "\u4E1A\u52A1\u5BF9\u8C61ID"
                                },
                                expectedVersion: {
                                  type: "string",
                                  minLength: 1,
                                  maxLength: 19,
                                  pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                                  description: "\u8BFB\u53D6\u65F6\u5BF9\u8C61\u7248\u672C\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                                }
                              },
                              required: [
                                "id",
                                "expectedVersion"
                              ]
                            },
                            quantity: {
                              type: "object",
                              additionalProperties: false,
                              properties: {
                                value: {
                                  type: "string",
                                  pattern: "^(?:0|[1-9][0-9]{0,13})(?:\\.[0-9]{1,6})?$",
                                  not: {
                                    pattern: "^0(?:\\.0+)?$"
                                  }
                                },
                                uomId: {
                                  type: "string",
                                  format: "uuid"
                                }
                              },
                              required: [
                                "value",
                                "uomId"
                              ]
                            },
                            dueOn: {
                              type: "string",
                              format: "date",
                              description: "\u8BE5\u884C\u4EA4\u671F"
                            },
                            pricePolicyRevision: {
                              type: "object",
                              additionalProperties: false,
                              properties: {
                                id: {
                                  type: "string",
                                  format: "uuid",
                                  description: "\u4E1A\u52A1\u5BF9\u8C61ID"
                                },
                                expectedVersion: {
                                  type: "string",
                                  minLength: 1,
                                  maxLength: 19,
                                  pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                                  description: "\u8BFB\u53D6\u65F6\u5BF9\u8C61\u7248\u672C\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                                }
                              },
                              required: [
                                "id",
                                "expectedVersion"
                              ]
                            },
                            expectedUnitPrice: {
                              type: "string",
                              pattern: "^(?:0|[1-9][0-9]{0,11})(?:\\.[0-9]{1,8})?$",
                              description: "\u62A5\u4EF7/\u5546\u4E1A\u6761\u6B3E\u516B\u4F4D\u771F\u5B9E\u5019\u9009\u5355\u4F4D\u4EF7\uFF0C\u4E0D\u9759\u9ED8\u541E\u7B2C\u4E94\u4F4D"
                            },
                            taxRate: {
                              type: "string",
                              pattern: "^(?:0(?:\\.[0-9]{1,6})?|1(?:\\.0{1,6})?)$"
                            },
                            priceBasis: {
                              type: "string",
                              enum: [
                                "per_uom",
                                "piece",
                                "weight",
                                "length",
                                "fixed_total"
                              ],
                              description: "\u8BA1\u4EF7\u91CF\u7EF4\u5EA6"
                            },
                            pricingMode: {
                              type: "string",
                              enum: [
                                "unit",
                                "fixed_total"
                              ]
                            },
                            priceUomId: {
                              type: "string",
                              format: "uuid"
                            },
                            taxBasis: {
                              type: "string",
                              enum: [
                                "inclusive",
                                "exclusive"
                              ]
                            },
                            expectedTotalAmount: {
                              type: "string",
                              pattern: "^(?:0|[1-9][0-9]{0,15})(?:\\.[0-9]{1,4})?$"
                            },
                            amountPolicyRevisionId: {
                              type: "string",
                              format: "uuid"
                            }
                          },
                          required: [
                            "clientLineKey",
                            "item",
                            "quantity",
                            "dueOn",
                            "taxRate",
                            "priceBasis",
                            "pricingMode",
                            "taxBasis"
                          ],
                          oneOf: [
                            {
                              properties: {
                                pricingMode: {
                                  const: "unit"
                                },
                                priceBasis: {
                                  enum: [
                                    "per_uom",
                                    "piece",
                                    "weight",
                                    "length"
                                  ]
                                }
                              },
                              required: [
                                "expectedUnitPrice",
                                "priceUomId",
                                "pricePolicyRevision"
                              ],
                              not: {
                                anyOf: [
                                  {
                                    required: [
                                      "expectedTotalAmount"
                                    ]
                                  },
                                  {
                                    required: [
                                      "amountPolicyRevisionId"
                                    ]
                                  }
                                ]
                              }
                            },
                            {
                              properties: {
                                pricingMode: {
                                  const: "fixed_total"
                                },
                                priceBasis: {
                                  const: "fixed_total"
                                }
                              },
                              required: [
                                "expectedTotalAmount",
                                "amountPolicyRevisionId"
                              ],
                              not: {
                                anyOf: [
                                  {
                                    required: [
                                      "expectedUnitPrice"
                                    ]
                                  },
                                  {
                                    required: [
                                      "priceUomId"
                                    ]
                                  },
                                  {
                                    required: [
                                      "pricePolicyRevision"
                                    ]
                                  }
                                ]
                              }
                            }
                          ]
                        },
                        description: "\u5B8C\u6574\u8BA2\u5355\u884C"
                      },
                      customerEvidenceRevisionIds: {
                        type: "array",
                        minItems: 1,
                        maxItems: 500,
                        items: {
                          type: "string",
                          format: "uuid",
                          description: "\u53D7\u6743\u4E14\u5DF2\u5B8C\u6210\u4E0A\u4F20\u7684\u6587\u4EF6\u4FEE\u8BA2ID"
                        },
                        description: "\u8BC1\u636E\u6587\u4EF6\u4FEE\u8BA2\uFF0C\u670D\u52A1\u5668\u67E5\u6458\u8981\u53CA\u8BBF\u95EE\u8303\u56F4"
                      },
                      draftPolicyRevisionId: {
                        type: "string",
                        format: "uuid",
                        description: "\u672C\u57DF\u8349\u7A3F\u7ED3\u6784\u53CA\u9A8C\u8BC1\u653F\u7B56"
                      }
                    },
                    required: [
                      "legalEntity",
                      "site",
                      "customer",
                      "customerOrderNo",
                      "orderedOn",
                      "currencyCode",
                      "lines",
                      "customerEvidenceRevisionIds",
                      "draftPolicyRevisionId"
                    ]
                  }
                },
                required: [
                  "businessDate",
                  "reason",
                  "payload"
                ],
                title: "\u9500\u552E\u8BA2\u5355\u5EFA\u7ACB\u8349\u7A3F\u8BF7\u6C42"
              },
              captureDependentProofsAllowed: {
                const: false
              }
            },
            required: [
              "schemaVersion",
              "tenantId",
              "actorId",
              "entryCode",
              "wireVersion",
              "business",
              "captureDependentProofsAllowed"
            ],
            $id: "urn:mrpmes:chain436:business.order.createDraft",
            $schema: "https://json-schema.org/draft/2020-12/schema"
          },
          referenceTrace: [
            {
              path: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U25\u6574\u8F6E\u5BA1\u67E5/boundary509/contracts/five-role.bundle.schema.json",
              pointer: "/$defs/logical-AV458-53d3d83c9e24a2dc23dc/properties/business",
              ref: "urn:mrpmes:chain436:business.order.createDraft",
              targetPath: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U21\u5B8C\u6574\u5951\u7EA6/chain436/contracts/business.order.createDraft.schema.json",
              targetPointer: ""
            }
          ]
        },
        logicalRequest: {
          path: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U25\u6574\u8F6E\u5BA1\u67E5/boundary509/contracts/five-role.bundle.schema.json",
          pointer: "/$defs/logical-AV458-53d3d83c9e24a2dc23dc",
          sha256: "4003579f9173a7be95d18bbadc2f1975ffd67e03d8084a21858189410ec433d7",
          schema: {
            type: "object",
            additionalProperties: false,
            properties: {
              schemaVersion: {
                const: "mes.logical-business.design.509.1"
              },
              actionVariantKey: {
                const: "AV458-53d3d83c9e24a2dc23dc"
              },
              commandCode: {
                const: "order.createDraft"
              },
              business: {
                type: "object",
                additionalProperties: false,
                properties: {
                  schemaVersion: {
                    const: "chain436-business.1"
                  },
                  tenantId: {
                    type: "string",
                    format: "uuid"
                  },
                  actorId: {
                    type: "string",
                    format: "uuid"
                  },
                  entryCode: {
                    const: "order.createDraft"
                  },
                  wireVersion: {
                    const: "u22-sales-engineering-plan.design.1"
                  },
                  business: {
                    type: "object",
                    additionalProperties: false,
                    properties: {
                      businessDate: {
                        type: "string",
                        format: "date",
                        description: "\u4E3B\u4F53\u7ECF\u8425\u65E5\u5386\u4E1A\u52A1\u65E5\uFF1B\u4E0D\u4F1A\u51B3\u5B9Acreated_at\u5206\u533A"
                      },
                      reason: {
                        type: "string",
                        minLength: 1,
                        maxLength: 2e3,
                        description: "\u539F\u56E0\uFF1B\u5BA1\u6279\u548C\u5BA1\u8BA1\u7528\u9014"
                      },
                      payload: {
                        type: "object",
                        additionalProperties: false,
                        properties: {
                          legalEntity: {
                            type: "object",
                            additionalProperties: false,
                            properties: {
                              id: {
                                type: "string",
                                format: "uuid",
                                description: "\u4E1A\u52A1\u5BF9\u8C61ID"
                              },
                              expectedVersion: {
                                type: "string",
                                minLength: 1,
                                maxLength: 19,
                                pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                                description: "\u8BFB\u53D6\u65F6\u5BF9\u8C61\u7248\u672C\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                              }
                            },
                            required: [
                              "id",
                              "expectedVersion"
                            ]
                          },
                          site: {
                            type: "object",
                            additionalProperties: false,
                            properties: {
                              id: {
                                type: "string",
                                format: "uuid",
                                description: "\u4E1A\u52A1\u5BF9\u8C61ID"
                              },
                              expectedVersion: {
                                type: "string",
                                minLength: 1,
                                maxLength: 19,
                                pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                                description: "\u8BFB\u53D6\u65F6\u5BF9\u8C61\u7248\u672C\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                              }
                            },
                            required: [
                              "id",
                              "expectedVersion"
                            ]
                          },
                          customer: {
                            type: "object",
                            additionalProperties: false,
                            properties: {
                              id: {
                                type: "string",
                                format: "uuid",
                                description: "\u4E1A\u52A1\u5BF9\u8C61ID"
                              },
                              expectedVersion: {
                                type: "string",
                                minLength: 1,
                                maxLength: 19,
                                pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                                description: "\u8BFB\u53D6\u65F6\u5BF9\u8C61\u7248\u672C\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                              }
                            },
                            required: [
                              "id",
                              "expectedVersion"
                            ]
                          },
                          customerOrderNo: {
                            type: "string",
                            minLength: 1,
                            maxLength: 2e3,
                            description: "\u5BA2\u6237\u6765\u6E90\u53F7"
                          },
                          orderedOn: {
                            type: "string",
                            format: "date",
                            description: "\u5BA2\u6237\u8BA2\u5355\u65E5\u671F"
                          },
                          currencyCode: {
                            type: "string",
                            pattern: "^[A-Z]{3}$",
                            description: "\u5DF2\u542F\u7528\u8D27\u5E01\u4EE3\u7801\uFF0C\u4E0D\u6309\u6D4F\u89C8\u5668\u8BED\u8A00\u731C\u5E01\u79CD"
                          },
                          lines: {
                            type: "array",
                            minItems: 1,
                            maxItems: 500,
                            items: {
                              type: "object",
                              additionalProperties: false,
                              properties: {
                                clientLineKey: {
                                  type: "string",
                                  minLength: 1,
                                  maxLength: 2e3,
                                  description: "\u7A33\u5B9A\u8349\u7A3F\u884C\u952E\uFF0C\u91CD\u590D\u62D2\u7EDD"
                                },
                                item: {
                                  type: "object",
                                  additionalProperties: false,
                                  properties: {
                                    id: {
                                      type: "string",
                                      format: "uuid",
                                      description: "\u4E1A\u52A1\u5BF9\u8C61ID"
                                    },
                                    expectedVersion: {
                                      type: "string",
                                      minLength: 1,
                                      maxLength: 19,
                                      pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                                      description: "\u8BFB\u53D6\u65F6\u5BF9\u8C61\u7248\u672C\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                                    }
                                  },
                                  required: [
                                    "id",
                                    "expectedVersion"
                                  ]
                                },
                                specRevision: {
                                  type: "object",
                                  additionalProperties: false,
                                  properties: {
                                    id: {
                                      type: "string",
                                      format: "uuid",
                                      description: "\u4E1A\u52A1\u5BF9\u8C61ID"
                                    },
                                    expectedVersion: {
                                      type: "string",
                                      minLength: 1,
                                      maxLength: 19,
                                      pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                                      description: "\u8BFB\u53D6\u65F6\u5BF9\u8C61\u7248\u672C\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                                    }
                                  },
                                  required: [
                                    "id",
                                    "expectedVersion"
                                  ]
                                },
                                quantity: {
                                  type: "object",
                                  additionalProperties: false,
                                  properties: {
                                    value: {
                                      type: "string",
                                      pattern: "^(?:0|[1-9][0-9]{0,13})(?:\\.[0-9]{1,6})?$",
                                      not: {
                                        pattern: "^0(?:\\.0+)?$"
                                      }
                                    },
                                    uomId: {
                                      type: "string",
                                      format: "uuid"
                                    }
                                  },
                                  required: [
                                    "value",
                                    "uomId"
                                  ]
                                },
                                dueOn: {
                                  type: "string",
                                  format: "date",
                                  description: "\u8BE5\u884C\u4EA4\u671F"
                                },
                                pricePolicyRevision: {
                                  type: "object",
                                  additionalProperties: false,
                                  properties: {
                                    id: {
                                      type: "string",
                                      format: "uuid",
                                      description: "\u4E1A\u52A1\u5BF9\u8C61ID"
                                    },
                                    expectedVersion: {
                                      type: "string",
                                      minLength: 1,
                                      maxLength: 19,
                                      pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                                      description: "\u8BFB\u53D6\u65F6\u5BF9\u8C61\u7248\u672C\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                                    }
                                  },
                                  required: [
                                    "id",
                                    "expectedVersion"
                                  ]
                                },
                                expectedUnitPrice: {
                                  type: "string",
                                  pattern: "^(?:0|[1-9][0-9]{0,11})(?:\\.[0-9]{1,8})?$",
                                  description: "\u62A5\u4EF7/\u5546\u4E1A\u6761\u6B3E\u516B\u4F4D\u771F\u5B9E\u5019\u9009\u5355\u4F4D\u4EF7\uFF0C\u4E0D\u9759\u9ED8\u541E\u7B2C\u4E94\u4F4D"
                                },
                                taxRate: {
                                  type: "string",
                                  pattern: "^(?:0(?:\\.[0-9]{1,6})?|1(?:\\.0{1,6})?)$"
                                },
                                priceBasis: {
                                  type: "string",
                                  enum: [
                                    "per_uom",
                                    "piece",
                                    "weight",
                                    "length",
                                    "fixed_total"
                                  ],
                                  description: "\u8BA1\u4EF7\u91CF\u7EF4\u5EA6"
                                },
                                pricingMode: {
                                  type: "string",
                                  enum: [
                                    "unit",
                                    "fixed_total"
                                  ]
                                },
                                priceUomId: {
                                  type: "string",
                                  format: "uuid"
                                },
                                taxBasis: {
                                  type: "string",
                                  enum: [
                                    "inclusive",
                                    "exclusive"
                                  ]
                                },
                                expectedTotalAmount: {
                                  type: "string",
                                  pattern: "^(?:0|[1-9][0-9]{0,15})(?:\\.[0-9]{1,4})?$"
                                },
                                amountPolicyRevisionId: {
                                  type: "string",
                                  format: "uuid"
                                }
                              },
                              required: [
                                "clientLineKey",
                                "item",
                                "quantity",
                                "dueOn",
                                "taxRate",
                                "priceBasis",
                                "pricingMode",
                                "taxBasis"
                              ],
                              oneOf: [
                                {
                                  properties: {
                                    pricingMode: {
                                      const: "unit"
                                    },
                                    priceBasis: {
                                      enum: [
                                        "per_uom",
                                        "piece",
                                        "weight",
                                        "length"
                                      ]
                                    }
                                  },
                                  required: [
                                    "expectedUnitPrice",
                                    "priceUomId",
                                    "pricePolicyRevision"
                                  ],
                                  not: {
                                    anyOf: [
                                      {
                                        required: [
                                          "expectedTotalAmount"
                                        ]
                                      },
                                      {
                                        required: [
                                          "amountPolicyRevisionId"
                                        ]
                                      }
                                    ]
                                  }
                                },
                                {
                                  properties: {
                                    pricingMode: {
                                      const: "fixed_total"
                                    },
                                    priceBasis: {
                                      const: "fixed_total"
                                    }
                                  },
                                  required: [
                                    "expectedTotalAmount",
                                    "amountPolicyRevisionId"
                                  ],
                                  not: {
                                    anyOf: [
                                      {
                                        required: [
                                          "expectedUnitPrice"
                                        ]
                                      },
                                      {
                                        required: [
                                          "priceUomId"
                                        ]
                                      },
                                      {
                                        required: [
                                          "pricePolicyRevision"
                                        ]
                                      }
                                    ]
                                  }
                                }
                              ]
                            },
                            description: "\u5B8C\u6574\u8BA2\u5355\u884C"
                          },
                          customerEvidenceRevisionIds: {
                            type: "array",
                            minItems: 1,
                            maxItems: 500,
                            items: {
                              type: "string",
                              format: "uuid",
                              description: "\u53D7\u6743\u4E14\u5DF2\u5B8C\u6210\u4E0A\u4F20\u7684\u6587\u4EF6\u4FEE\u8BA2ID"
                            },
                            description: "\u8BC1\u636E\u6587\u4EF6\u4FEE\u8BA2\uFF0C\u670D\u52A1\u5668\u67E5\u6458\u8981\u53CA\u8BBF\u95EE\u8303\u56F4"
                          },
                          draftPolicyRevisionId: {
                            type: "string",
                            format: "uuid",
                            description: "\u672C\u57DF\u8349\u7A3F\u7ED3\u6784\u53CA\u9A8C\u8BC1\u653F\u7B56"
                          }
                        },
                        required: [
                          "legalEntity",
                          "site",
                          "customer",
                          "customerOrderNo",
                          "orderedOn",
                          "currencyCode",
                          "lines",
                          "customerEvidenceRevisionIds",
                          "draftPolicyRevisionId"
                        ]
                      }
                    },
                    required: [
                      "businessDate",
                      "reason",
                      "payload"
                    ],
                    title: "\u9500\u552E\u8BA2\u5355\u5EFA\u7ACB\u8349\u7A3F\u8BF7\u6C42"
                  },
                  captureDependentProofsAllowed: {
                    const: false
                  }
                },
                required: [
                  "schemaVersion",
                  "tenantId",
                  "actorId",
                  "entryCode",
                  "wireVersion",
                  "business",
                  "captureDependentProofsAllowed"
                ],
                $id: "urn:mrpmes:chain436:business.order.createDraft",
                $schema: "https://json-schema.org/draft/2020-12/schema"
              }
            },
            required: [
              "schemaVersion",
              "actionVariantKey",
              "commandCode",
              "business"
            ],
            $id: "urn:mrpmes:boundary509:logical-AV458-53d3d83c9e24a2dc23dc",
            $schema: "https://json-schema.org/draft/2020-12/schema"
          },
          referenceTrace: [
            {
              path: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U25\u6574\u8F6E\u5BA1\u67E5/boundary509/contracts/five-role.bundle.schema.json",
              pointer: "/$defs/logical-AV458-53d3d83c9e24a2dc23dc/properties/business",
              ref: "urn:mrpmes:chain436:business.order.createDraft",
              targetPath: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U21\u5B8C\u6574\u5951\u7EA6/chain436/contracts/business.order.createDraft.schema.json",
              targetPointer: ""
            }
          ]
        },
        nativeRequest: {
          path: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U25\u6574\u8F6E\u5BA1\u67E5/native489/contracts/future139.entry.bundle.schema.json",
          pointer: "/$defs/8e338d4a82047ca645fd4eb3/$defs/n2ee3868dcf58a4ce842cf4a3",
          sha256: "aa431decc89abee23b765bf43c376747dc5678e321169757c3a8aec96532179c",
          schema: {
            type: "object",
            additionalProperties: false,
            properties: {
              schemaVersion: {
                const: "u22-chain436-native.design.1.native464"
              },
              idempotencyKey: {
                type: "string",
                minLength: 1,
                maxLength: 128
              },
              businessDate: {
                type: "string",
                format: "date",
                description: "\u4E3B\u4F53\u7ECF\u8425\u65E5\u5386\u4E1A\u52A1\u65E5\uFF1B\u4E0D\u4F1A\u51B3\u5B9Acreated_at\u5206\u533A"
              },
              reason: {
                type: "string",
                minLength: 1,
                maxLength: 2e3,
                description: "\u539F\u56E0\uFF1B\u5BA1\u6279\u548C\u5BA1\u8BA1\u7528\u9014"
              },
              approvalRef: {
                type: "string",
                format: "uuid",
                description: "\u670D\u52A1\u7AEF\u6838\u9A8C\u7684\u6279\u51C6\u8EAB\u4EFD"
              },
              dependencySnapshotId: {
                type: "string",
                format: "uuid",
                description: "\u8DE8\u5BF9\u8C61\u8BFB\u53D6\u5FEB\u7167\u8EAB\u4EFD"
              },
              payload: {
                type: "object",
                additionalProperties: false,
                properties: {
                  legalEntity: {
                    type: "object",
                    additionalProperties: false,
                    properties: {
                      id: {
                        type: "string",
                        format: "uuid",
                        description: "\u4E1A\u52A1\u5BF9\u8C61ID"
                      },
                      expectedVersion: {
                        type: "string",
                        minLength: 1,
                        maxLength: 19,
                        pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                        description: "\u8BFB\u53D6\u65F6\u5BF9\u8C61\u7248\u672C\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                      }
                    },
                    required: [
                      "id",
                      "expectedVersion"
                    ]
                  },
                  site: {
                    type: "object",
                    additionalProperties: false,
                    properties: {
                      id: {
                        type: "string",
                        format: "uuid",
                        description: "\u4E1A\u52A1\u5BF9\u8C61ID"
                      },
                      expectedVersion: {
                        type: "string",
                        minLength: 1,
                        maxLength: 19,
                        pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                        description: "\u8BFB\u53D6\u65F6\u5BF9\u8C61\u7248\u672C\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                      }
                    },
                    required: [
                      "id",
                      "expectedVersion"
                    ]
                  },
                  customer: {
                    type: "object",
                    additionalProperties: false,
                    properties: {
                      id: {
                        type: "string",
                        format: "uuid",
                        description: "\u4E1A\u52A1\u5BF9\u8C61ID"
                      },
                      expectedVersion: {
                        type: "string",
                        minLength: 1,
                        maxLength: 19,
                        pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                        description: "\u8BFB\u53D6\u65F6\u5BF9\u8C61\u7248\u672C\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                      }
                    },
                    required: [
                      "id",
                      "expectedVersion"
                    ]
                  },
                  customerOrderNo: {
                    type: "string",
                    minLength: 1,
                    maxLength: 2e3,
                    description: "\u5BA2\u6237\u6765\u6E90\u53F7"
                  },
                  orderedOn: {
                    type: "string",
                    format: "date",
                    description: "\u5BA2\u6237\u8BA2\u5355\u65E5\u671F"
                  },
                  currencyCode: {
                    type: "string",
                    pattern: "^[A-Z]{3}$",
                    description: "\u5DF2\u542F\u7528\u8D27\u5E01\u4EE3\u7801\uFF0C\u4E0D\u6309\u6D4F\u89C8\u5668\u8BED\u8A00\u731C\u5E01\u79CD"
                  },
                  lines: {
                    type: "array",
                    minItems: 1,
                    maxItems: 500,
                    items: {
                      type: "object",
                      additionalProperties: false,
                      properties: {
                        clientLineKey: {
                          type: "string",
                          minLength: 1,
                          maxLength: 2e3,
                          description: "\u7A33\u5B9A\u8349\u7A3F\u884C\u952E\uFF0C\u91CD\u590D\u62D2\u7EDD"
                        },
                        item: {
                          type: "object",
                          additionalProperties: false,
                          properties: {
                            id: {
                              type: "string",
                              format: "uuid",
                              description: "\u4E1A\u52A1\u5BF9\u8C61ID"
                            },
                            expectedVersion: {
                              type: "string",
                              minLength: 1,
                              maxLength: 19,
                              pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                              description: "\u8BFB\u53D6\u65F6\u5BF9\u8C61\u7248\u672C\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                            }
                          },
                          required: [
                            "id",
                            "expectedVersion"
                          ]
                        },
                        specRevision: {
                          type: "object",
                          additionalProperties: false,
                          properties: {
                            id: {
                              type: "string",
                              format: "uuid",
                              description: "\u4E1A\u52A1\u5BF9\u8C61ID"
                            },
                            expectedVersion: {
                              type: "string",
                              minLength: 1,
                              maxLength: 19,
                              pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                              description: "\u8BFB\u53D6\u65F6\u5BF9\u8C61\u7248\u672C\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                            }
                          },
                          required: [
                            "id",
                            "expectedVersion"
                          ]
                        },
                        quantity: {
                          type: "object",
                          additionalProperties: false,
                          properties: {
                            value: {
                              type: "string",
                              pattern: "^(?:0|[1-9][0-9]{0,13})(?:\\.[0-9]{1,6})?$",
                              not: {
                                pattern: "^0(?:\\.0+)?$"
                              }
                            },
                            uomId: {
                              type: "string",
                              format: "uuid"
                            }
                          },
                          required: [
                            "value",
                            "uomId"
                          ]
                        },
                        dueOn: {
                          type: "string",
                          format: "date",
                          description: "\u8BE5\u884C\u4EA4\u671F"
                        },
                        pricePolicyRevision: {
                          type: "object",
                          additionalProperties: false,
                          properties: {
                            id: {
                              type: "string",
                              format: "uuid",
                              description: "\u4E1A\u52A1\u5BF9\u8C61ID"
                            },
                            expectedVersion: {
                              type: "string",
                              minLength: 1,
                              maxLength: 19,
                              pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                              description: "\u8BFB\u53D6\u65F6\u5BF9\u8C61\u7248\u672C\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                            }
                          },
                          required: [
                            "id",
                            "expectedVersion"
                          ]
                        },
                        expectedUnitPrice: {
                          type: "string",
                          pattern: "^(?:0|[1-9][0-9]{0,11})(?:\\.[0-9]{1,8})?$",
                          description: "\u62A5\u4EF7/\u5546\u4E1A\u6761\u6B3E\u516B\u4F4D\u771F\u5B9E\u5019\u9009\u5355\u4F4D\u4EF7\uFF0C\u4E0D\u9759\u9ED8\u541E\u7B2C\u4E94\u4F4D"
                        },
                        taxRate: {
                          type: "string",
                          pattern: "^(?:0(?:\\.[0-9]{1,6})?|1(?:\\.0{1,6})?)$"
                        },
                        priceBasis: {
                          type: "string",
                          enum: [
                            "per_uom",
                            "piece",
                            "weight",
                            "length",
                            "fixed_total"
                          ],
                          description: "\u8BA1\u4EF7\u91CF\u7EF4\u5EA6"
                        },
                        pricingMode: {
                          type: "string",
                          enum: [
                            "unit",
                            "fixed_total"
                          ]
                        },
                        priceUomId: {
                          type: "string",
                          format: "uuid"
                        },
                        taxBasis: {
                          type: "string",
                          enum: [
                            "inclusive",
                            "exclusive"
                          ]
                        },
                        expectedTotalAmount: {
                          type: "string",
                          pattern: "^(?:0|[1-9][0-9]{0,15})(?:\\.[0-9]{1,4})?$"
                        },
                        amountPolicyRevisionId: {
                          type: "string",
                          format: "uuid"
                        }
                      },
                      required: [
                        "clientLineKey",
                        "item",
                        "quantity",
                        "dueOn",
                        "taxRate",
                        "priceBasis",
                        "pricingMode",
                        "taxBasis"
                      ],
                      oneOf: [
                        {
                          properties: {
                            pricingMode: {
                              const: "unit"
                            },
                            priceBasis: {
                              enum: [
                                "per_uom",
                                "piece",
                                "weight",
                                "length"
                              ]
                            }
                          },
                          required: [
                            "expectedUnitPrice",
                            "priceUomId",
                            "pricePolicyRevision"
                          ],
                          not: {
                            anyOf: [
                              {
                                required: [
                                  "expectedTotalAmount"
                                ]
                              },
                              {
                                required: [
                                  "amountPolicyRevisionId"
                                ]
                              }
                            ]
                          }
                        },
                        {
                          properties: {
                            pricingMode: {
                              const: "fixed_total"
                            },
                            priceBasis: {
                              const: "fixed_total"
                            }
                          },
                          required: [
                            "expectedTotalAmount",
                            "amountPolicyRevisionId"
                          ],
                          not: {
                            anyOf: [
                              {
                                required: [
                                  "expectedUnitPrice"
                                ]
                              },
                              {
                                required: [
                                  "priceUomId"
                                ]
                              },
                              {
                                required: [
                                  "pricePolicyRevision"
                                ]
                              }
                            ]
                          }
                        }
                      ]
                    },
                    description: "\u5B8C\u6574\u8BA2\u5355\u884C"
                  },
                  customerEvidenceRevisionIds: {
                    type: "array",
                    minItems: 1,
                    maxItems: 500,
                    items: {
                      type: "string",
                      format: "uuid",
                      description: "\u53D7\u6743\u4E14\u5DF2\u5B8C\u6210\u4E0A\u4F20\u7684\u6587\u4EF6\u4FEE\u8BA2ID"
                    },
                    description: "\u8BC1\u636E\u6587\u4EF6\u4FEE\u8BA2\uFF0C\u670D\u52A1\u5668\u67E5\u6458\u8981\u53CA\u8BBF\u95EE\u8303\u56F4"
                  },
                  draftPolicyRevisionId: {
                    type: "string",
                    format: "uuid",
                    description: "\u672C\u57DF\u8349\u7A3F\u7ED3\u6784\u53CA\u9A8C\u8BC1\u653F\u7B56"
                  }
                },
                required: [
                  "legalEntity",
                  "site",
                  "customer",
                  "customerOrderNo",
                  "orderedOn",
                  "currencyCode",
                  "lines",
                  "customerEvidenceRevisionIds",
                  "draftPolicyRevisionId"
                ]
              }
            },
            required: [
              "schemaVersion",
              "idempotencyKey",
              "businessDate",
              "reason",
              "payload"
            ],
            title: "\u9500\u552E\u8BA2\u5355\u5EFA\u7ACB\u8349\u7A3F\u8BF7\u6C42"
          },
          referenceTrace: [
            {
              path: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U25\u6574\u8F6E\u5BA1\u67E5/native489/contracts/future139.entry.bundle.schema.json",
              pointer: "/$defs/b5f63137920705b1e3d4e74d/properties/nativeInput",
              ref: "urn:mrpmes:native489:fork:8e338d4a82047ca645fd4eb3#/$defs/nff0f454e93fbc960c50edd54",
              targetPath: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U25\u6574\u8F6E\u5BA1\u67E5/native489/contracts/future139.entry.bundle.schema.json",
              targetPointer: "/$defs/8e338d4a82047ca645fd4eb3/$defs/nff0f454e93fbc960c50edd54"
            },
            {
              path: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U25\u6574\u8F6E\u5BA1\u67E5/native489/contracts/future139.entry.bundle.schema.json",
              pointer: "/$defs/8e338d4a82047ca645fd4eb3/$defs/nff0f454e93fbc960c50edd54/properties/nativeRequest",
              ref: "urn:mrpmes:native489:fork:8e338d4a82047ca645fd4eb3#/$defs/n2ee3868dcf58a4ce842cf4a3",
              targetPath: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U25\u6574\u8F6E\u5BA1\u67E5/native489/contracts/future139.entry.bundle.schema.json",
              targetPointer: "/$defs/8e338d4a82047ca645fd4eb3/$defs/n2ee3868dcf58a4ce842cf4a3"
            }
          ]
        },
        nativeResponse: {
          path: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U25\u6574\u8F6E\u5BA1\u67E5/boundary509/contracts/five-role.bundle.schema.json",
          pointer: "/$defs/output-5d1eca6be5a506acfce2a405/$defs/n51b1fcffc599e46c170571e2",
          sha256: "4003579f9173a7be95d18bbadc2f1975ffd67e03d8084a21858189410ec433d7",
          schema: {
            type: "object",
            additionalProperties: false,
            properties: {
              status: {
                const: "completed"
              },
              receipt: {
                type: "object",
                additionalProperties: false,
                properties: {
                  receiptId: {
                    type: "string",
                    format: "uuid",
                    description: "\u5168\u65F6\u95F4\u7A33\u5B9A\u547D\u4EE4\u56DE\u6267ID"
                  },
                  commandCode: {
                    const: "order.createDraft"
                  },
                  idempotencyKey: {
                    type: "string",
                    minLength: 1,
                    maxLength: 2e3,
                    description: "\u539F\u59CB\u547D\u4EE4\u952E"
                  },
                  resultKind: {
                    const: "draft"
                  },
                  completedAt: {
                    type: "string",
                    format: "date-time",
                    pattern: "(?:Z|[+-][0-9]{2}:[0-9]{2})$",
                    description: "\u670D\u52A1\u7AEF\u5B8C\u6210\u65F6\u95F4"
                  },
                  replayed: {
                    type: "boolean"
                  },
                  affectedObjects: {
                    type: "array",
                    minItems: 1,
                    maxItems: 500,
                    items: {
                      type: "object",
                      additionalProperties: false,
                      properties: {
                        objectType: {
                          type: "string",
                          minLength: 1,
                          maxLength: 2e3,
                          description: "\u6CE8\u518C\u5BF9\u8C61\u7C7B\u578B"
                        },
                        objectId: {
                          type: "string",
                          format: "uuid",
                          description: "\u5BF9\u8C61ID"
                        },
                        version: {
                          type: "string",
                          minLength: 1,
                          maxLength: 19,
                          pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                          description: "\u63D0\u4EA4\u540E\u7684\u7248\u672C\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                        }
                      },
                      required: [
                        "objectType",
                        "objectId",
                        "version"
                      ]
                    },
                    description: "\u53EA\u8FD4\u56DE\u6709\u6743\u8BFB\u53D6\u7684\u5BF9\u8C61\u6458\u8981"
                  }
                },
                required: [
                  "receiptId",
                  "commandCode",
                  "idempotencyKey",
                  "resultKind",
                  "completedAt",
                  "replayed",
                  "affectedObjects"
                ]
              },
              result: {
                type: "object",
                additionalProperties: false,
                properties: {
                  draftId: {
                    type: "string",
                    format: "uuid",
                    description: "\u9886\u57DF\u8349\u7A3F"
                  },
                  draftVersion: {
                    type: "string",
                    minLength: 1,
                    maxLength: 19,
                    pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                    description: "\u5F53\u524D\u8349\u7A3F\u7248\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                  },
                  state: {
                    const: "draft"
                  }
                },
                required: [
                  "draftId",
                  "draftVersion",
                  "state"
                ]
              }
            },
            required: [
              "status",
              "receipt",
              "result"
            ],
            title: "\u9500\u552E\u8BA2\u5355\u5EFA\u7ACB\u8349\u7A3F\u54CD\u5E94"
          },
          referenceTrace: [
            {
              path: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U25\u6574\u8F6E\u5BA1\u67E5/envelope428/contracts/592-five-role-and-domain-result.bundle.schema.json",
              pointer: "/$defs/domain-response-AV458-53d3d83c9e24a2dc23dc/properties/nativeResult/properties/nativeResponse",
              ref: "urn:mrpmes:boundary509:output-5d1eca6be5a506acfce2a405#/$defs/n51b1fcffc599e46c170571e2",
              targetPath: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U25\u6574\u8F6E\u5BA1\u67E5/boundary509/contracts/five-role.bundle.schema.json",
              targetPointer: "/$defs/output-5d1eca6be5a506acfce2a405/$defs/n51b1fcffc599e46c170571e2"
            }
          ]
        },
        nativeBusinessResult: {
          path: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U25\u6574\u8F6E\u5BA1\u67E5/boundary509/contracts/five-role.bundle.schema.json",
          pointer: "/$defs/output-5d1eca6be5a506acfce2a405/$defs/n51b1fcffc599e46c170571e2/properties/result",
          sha256: "4003579f9173a7be95d18bbadc2f1975ffd67e03d8084a21858189410ec433d7",
          schema: {
            type: "object",
            additionalProperties: false,
            properties: {
              draftId: {
                type: "string",
                format: "uuid",
                description: "\u9886\u57DF\u8349\u7A3F"
              },
              draftVersion: {
                type: "string",
                minLength: 1,
                maxLength: 19,
                pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                description: "\u5F53\u524D\u8349\u7A3F\u7248\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
              },
              state: {
                const: "draft"
              }
            },
            required: [
              "draftId",
              "draftVersion",
              "state"
            ]
          },
          referenceTrace: []
        }
      },
      selectionChain: [
        {
          path: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U25\u6574\u8F6E\u5BA1\u67E5/domainReview516/\u4E3B\u4EE3\u7406\u96C6\u4E2D\u5408\u5E76/213\u51C6\u786E\u91C7\u7528\u53CA\u5168613\u8EAB\u4EFD\u5019\u9009516.json",
          pointer: "/entries/14",
          sha256: "85db1bcf7e3a1d33207c9c41d11dcfa29b3abba400b15846c0a8dca7fa4dd0ee"
        },
        {
          path: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U25\u6574\u8F6E\u5BA1\u67E5/domainReview515/\u4E3B\u4EE3\u7406\u8D22\u52A1\u51C6\u786E\u9009\u62E9/213\u539F\u5355\u5143\u51C6\u786E\u8BBE\u8BA1\u91C7\u7528\u4E0E\u5269\u4F59213\u76EE\u5F55515.json",
          pointer: "/entries/14",
          sha256: "169d44c889664307eca6c2c73167208194efaa5420017f9952d8e06d9c2078ca"
        },
        {
          path: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U25\u6574\u8F6E\u5BA1\u67E5/domainReview515/\u4E3B\u4EE3\u7406\u8D22\u52A1\u51C6\u786E\u9009\u62E9/213\u539F\u5355\u5143\u51C6\u786E\u8BBE\u8BA1\u91C7\u7528\u4E0E\u5269\u4F59213\u76EE\u5F55515.json",
          pointer: "/overrides/68",
          sha256: "169d44c889664307eca6c2c73167208194efaa5420017f9952d8e06d9c2078ca"
        },
        {
          path: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U25\u6574\u8F6E\u5BA1\u67E5/domainReview515/P1-\u9700\u6C42\u8BA2\u5355\u5DE5\u7A0B75/75\u51C6\u786E\u5165\u53E3\u4E1A\u52A1\u6765\u6E90\u5199\u8005\u5C97\u4F4D\u7CBE\u7B80\u76EE\u5F55515.json",
          sha256: "87e368d6cab32c77d884933d1bbdc28bd0e073a3ccc856896c2dd54ee7d004d0",
          pointer: "/entries/14"
        },
        {
          path: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U25\u6574\u8F6E\u5BA1\u67E5/eventAdopt502/618\u5165\u53E3\u4EC548\u4E8B\u4EF6\u89D2\u8272\u4FEE\u6B63\u8BBE\u8BA1\u9009\u62E9502.json",
          sha256: "9f550d162fbe10c196d944da2089c4aab89c780386ea554939d3026e9a7786b1",
          pointer: "/entries/14"
        },
        {
          path: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U25\u6574\u8F6E\u5BA1\u67E5/finalReview517/\u4E3B\u4EE3\u7406\u96C6\u4E2D\u91C7\u7528/56\u5DE5\u4F5C\u533A613\u539F\u5355\u514322\u8F93\u51FA39\u77E5\u8BC6\u5E93\u73B0\u884C\u8054\u5408\u9009\u62E9517.json",
          pointer: "/pages/2/actualActions/0",
          sha256: "43eb7f622d64f1ddebfeaf2c93a9b14a006fa17348ce82c88eda1f6ae598282c"
        }
      ]
    },
    revise: {
      command: "order.reviseDraft",
      unit: "UNIT515-099daa7919b0f8a07ddbd465",
      av: "AV458-739a24c1e0b10a4246f1",
      roles: {
        pureBusiness: {
          path: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U21\u5B8C\u6574\u5951\u7EA6/chain436/contracts/business.order.reviseDraft.schema.json",
          pointer: "",
          sha256: "337e90142eb4254f4546fecbd12660e82a3a22828ad9e20b51094518ea30a3c9",
          schema: {
            type: "object",
            additionalProperties: false,
            properties: {
              schemaVersion: {
                const: "chain436-business.1"
              },
              tenantId: {
                type: "string",
                format: "uuid"
              },
              actorId: {
                type: "string",
                format: "uuid"
              },
              entryCode: {
                const: "order.reviseDraft"
              },
              wireVersion: {
                const: "u22-sales-engineering-plan.design.1"
              },
              business: {
                type: "object",
                additionalProperties: false,
                properties: {
                  businessDate: {
                    type: "string",
                    format: "date",
                    description: "\u4E3B\u4F53\u7ECF\u8425\u65E5\u5386\u4E1A\u52A1\u65E5\uFF1B\u4E0D\u4F1A\u51B3\u5B9Acreated_at\u5206\u533A"
                  },
                  reason: {
                    type: "string",
                    minLength: 1,
                    maxLength: 2e3,
                    description: "\u539F\u56E0\uFF1B\u5BA1\u6279\u548C\u5BA1\u8BA1\u7528\u9014"
                  },
                  payload: {
                    type: "object",
                    additionalProperties: false,
                    properties: {
                      legalEntity: {
                        type: "object",
                        additionalProperties: false,
                        properties: {
                          id: {
                            type: "string",
                            format: "uuid",
                            description: "\u4E1A\u52A1\u5BF9\u8C61ID"
                          },
                          expectedVersion: {
                            type: "string",
                            minLength: 1,
                            maxLength: 19,
                            pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                            description: "\u8BFB\u53D6\u65F6\u5BF9\u8C61\u7248\u672C\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                          }
                        },
                        required: [
                          "id",
                          "expectedVersion"
                        ]
                      },
                      site: {
                        type: "object",
                        additionalProperties: false,
                        properties: {
                          id: {
                            type: "string",
                            format: "uuid",
                            description: "\u4E1A\u52A1\u5BF9\u8C61ID"
                          },
                          expectedVersion: {
                            type: "string",
                            minLength: 1,
                            maxLength: 19,
                            pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                            description: "\u8BFB\u53D6\u65F6\u5BF9\u8C61\u7248\u672C\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                          }
                        },
                        required: [
                          "id",
                          "expectedVersion"
                        ]
                      },
                      customer: {
                        type: "object",
                        additionalProperties: false,
                        properties: {
                          id: {
                            type: "string",
                            format: "uuid",
                            description: "\u4E1A\u52A1\u5BF9\u8C61ID"
                          },
                          expectedVersion: {
                            type: "string",
                            minLength: 1,
                            maxLength: 19,
                            pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                            description: "\u8BFB\u53D6\u65F6\u5BF9\u8C61\u7248\u672C\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                          }
                        },
                        required: [
                          "id",
                          "expectedVersion"
                        ]
                      },
                      customerOrderNo: {
                        type: "string",
                        minLength: 1,
                        maxLength: 2e3,
                        description: "\u5BA2\u6237\u6765\u6E90\u53F7"
                      },
                      orderedOn: {
                        type: "string",
                        format: "date",
                        description: "\u5BA2\u6237\u8BA2\u5355\u65E5\u671F"
                      },
                      currencyCode: {
                        type: "string",
                        pattern: "^[A-Z]{3}$",
                        description: "\u5DF2\u542F\u7528\u8D27\u5E01\u4EE3\u7801\uFF0C\u4E0D\u6309\u6D4F\u89C8\u5668\u8BED\u8A00\u731C\u5E01\u79CD"
                      },
                      lines: {
                        type: "array",
                        minItems: 1,
                        maxItems: 500,
                        items: {
                          type: "object",
                          additionalProperties: false,
                          properties: {
                            clientLineKey: {
                              type: "string",
                              minLength: 1,
                              maxLength: 2e3,
                              description: "\u7A33\u5B9A\u8349\u7A3F\u884C\u952E\uFF0C\u91CD\u590D\u62D2\u7EDD"
                            },
                            item: {
                              type: "object",
                              additionalProperties: false,
                              properties: {
                                id: {
                                  type: "string",
                                  format: "uuid",
                                  description: "\u4E1A\u52A1\u5BF9\u8C61ID"
                                },
                                expectedVersion: {
                                  type: "string",
                                  minLength: 1,
                                  maxLength: 19,
                                  pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                                  description: "\u8BFB\u53D6\u65F6\u5BF9\u8C61\u7248\u672C\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                                }
                              },
                              required: [
                                "id",
                                "expectedVersion"
                              ]
                            },
                            specRevision: {
                              type: "object",
                              additionalProperties: false,
                              properties: {
                                id: {
                                  type: "string",
                                  format: "uuid",
                                  description: "\u4E1A\u52A1\u5BF9\u8C61ID"
                                },
                                expectedVersion: {
                                  type: "string",
                                  minLength: 1,
                                  maxLength: 19,
                                  pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                                  description: "\u8BFB\u53D6\u65F6\u5BF9\u8C61\u7248\u672C\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                                }
                              },
                              required: [
                                "id",
                                "expectedVersion"
                              ]
                            },
                            quantity: {
                              type: "object",
                              additionalProperties: false,
                              properties: {
                                value: {
                                  type: "string",
                                  pattern: "^(?:0|[1-9][0-9]{0,13})(?:\\.[0-9]{1,6})?$",
                                  not: {
                                    pattern: "^0(?:\\.0+)?$"
                                  }
                                },
                                uomId: {
                                  type: "string",
                                  format: "uuid"
                                }
                              },
                              required: [
                                "value",
                                "uomId"
                              ]
                            },
                            dueOn: {
                              type: "string",
                              format: "date",
                              description: "\u8BE5\u884C\u4EA4\u671F"
                            },
                            pricePolicyRevision: {
                              type: "object",
                              additionalProperties: false,
                              properties: {
                                id: {
                                  type: "string",
                                  format: "uuid",
                                  description: "\u4E1A\u52A1\u5BF9\u8C61ID"
                                },
                                expectedVersion: {
                                  type: "string",
                                  minLength: 1,
                                  maxLength: 19,
                                  pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                                  description: "\u8BFB\u53D6\u65F6\u5BF9\u8C61\u7248\u672C\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                                }
                              },
                              required: [
                                "id",
                                "expectedVersion"
                              ]
                            },
                            expectedUnitPrice: {
                              type: "string",
                              pattern: "^(?:0|[1-9][0-9]{0,11})(?:\\.[0-9]{1,8})?$",
                              description: "\u62A5\u4EF7/\u5546\u4E1A\u6761\u6B3E\u516B\u4F4D\u771F\u5B9E\u5019\u9009\u5355\u4F4D\u4EF7\uFF0C\u4E0D\u9759\u9ED8\u541E\u7B2C\u4E94\u4F4D"
                            },
                            taxRate: {
                              type: "string",
                              pattern: "^(?:0(?:\\.[0-9]{1,6})?|1(?:\\.0{1,6})?)$"
                            },
                            priceBasis: {
                              type: "string",
                              enum: [
                                "per_uom",
                                "piece",
                                "weight",
                                "length",
                                "fixed_total"
                              ],
                              description: "\u8BA1\u4EF7\u91CF\u7EF4\u5EA6"
                            },
                            pricingMode: {
                              type: "string",
                              enum: [
                                "unit",
                                "fixed_total"
                              ]
                            },
                            priceUomId: {
                              type: "string",
                              format: "uuid"
                            },
                            taxBasis: {
                              type: "string",
                              enum: [
                                "inclusive",
                                "exclusive"
                              ]
                            },
                            expectedTotalAmount: {
                              type: "string",
                              pattern: "^(?:0|[1-9][0-9]{0,15})(?:\\.[0-9]{1,4})?$"
                            },
                            amountPolicyRevisionId: {
                              type: "string",
                              format: "uuid"
                            }
                          },
                          required: [
                            "clientLineKey",
                            "item",
                            "quantity",
                            "dueOn",
                            "taxRate",
                            "priceBasis",
                            "pricingMode",
                            "taxBasis"
                          ],
                          oneOf: [
                            {
                              properties: {
                                pricingMode: {
                                  const: "unit"
                                },
                                priceBasis: {
                                  enum: [
                                    "per_uom",
                                    "piece",
                                    "weight",
                                    "length"
                                  ]
                                }
                              },
                              required: [
                                "expectedUnitPrice",
                                "priceUomId",
                                "pricePolicyRevision"
                              ],
                              not: {
                                anyOf: [
                                  {
                                    required: [
                                      "expectedTotalAmount"
                                    ]
                                  },
                                  {
                                    required: [
                                      "amountPolicyRevisionId"
                                    ]
                                  }
                                ]
                              }
                            },
                            {
                              properties: {
                                pricingMode: {
                                  const: "fixed_total"
                                },
                                priceBasis: {
                                  const: "fixed_total"
                                }
                              },
                              required: [
                                "expectedTotalAmount",
                                "amountPolicyRevisionId"
                              ],
                              not: {
                                anyOf: [
                                  {
                                    required: [
                                      "expectedUnitPrice"
                                    ]
                                  },
                                  {
                                    required: [
                                      "priceUomId"
                                    ]
                                  },
                                  {
                                    required: [
                                      "pricePolicyRevision"
                                    ]
                                  }
                                ]
                              }
                            }
                          ]
                        },
                        description: "\u5B8C\u6574\u8BA2\u5355\u884C"
                      },
                      customerEvidenceRevisionIds: {
                        type: "array",
                        minItems: 1,
                        maxItems: 500,
                        items: {
                          type: "string",
                          format: "uuid",
                          description: "\u53D7\u6743\u4E14\u5DF2\u5B8C\u6210\u4E0A\u4F20\u7684\u6587\u4EF6\u4FEE\u8BA2ID"
                        },
                        description: "\u8BC1\u636E\u6587\u4EF6\u4FEE\u8BA2\uFF0C\u670D\u52A1\u5668\u67E5\u6458\u8981\u53CA\u8BBF\u95EE\u8303\u56F4"
                      },
                      draftPolicyRevisionId: {
                        type: "string",
                        format: "uuid",
                        description: "\u672C\u57DF\u8349\u7A3F\u7ED3\u6784\u53CA\u9A8C\u8BC1\u653F\u7B56"
                      },
                      draft: {
                        type: "object",
                        additionalProperties: false,
                        properties: {
                          id: {
                            type: "string",
                            format: "uuid",
                            description: "\u4E1A\u52A1\u5BF9\u8C61ID"
                          },
                          expectedVersion: {
                            type: "string",
                            minLength: 1,
                            maxLength: 19,
                            pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                            description: "\u8BFB\u53D6\u65F6\u5BF9\u8C61\u7248\u672C\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                          }
                        },
                        required: [
                          "id",
                          "expectedVersion"
                        ]
                      },
                      contentDigest: {
                        type: "string",
                        pattern: "^[0-9a-f]{64}$",
                        description: "\u66FF\u4EE3\u5B8C\u6574\u6B63\u6587\u6458\u8981"
                      }
                    },
                    required: [
                      "legalEntity",
                      "site",
                      "customer",
                      "customerOrderNo",
                      "orderedOn",
                      "currencyCode",
                      "lines",
                      "customerEvidenceRevisionIds",
                      "draftPolicyRevisionId",
                      "draft",
                      "contentDigest"
                    ]
                  }
                },
                required: [
                  "businessDate",
                  "reason",
                  "payload"
                ],
                title: "\u9500\u552E\u8BA2\u5355\u5B8C\u6574\u4FEE\u6539\u8349\u7A3F\u8BF7\u6C42"
              },
              captureDependentProofsAllowed: {
                const: false
              }
            },
            required: [
              "schemaVersion",
              "tenantId",
              "actorId",
              "entryCode",
              "wireVersion",
              "business",
              "captureDependentProofsAllowed"
            ],
            $id: "urn:mrpmes:chain436:business.order.reviseDraft",
            $schema: "https://json-schema.org/draft/2020-12/schema"
          },
          referenceTrace: [
            {
              path: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U25\u6574\u8F6E\u5BA1\u67E5/boundary509/contracts/five-role.bundle.schema.json",
              pointer: "/$defs/logical-AV458-739a24c1e0b10a4246f1/properties/business",
              ref: "urn:mrpmes:chain436:business.order.reviseDraft",
              targetPath: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U21\u5B8C\u6574\u5951\u7EA6/chain436/contracts/business.order.reviseDraft.schema.json",
              targetPointer: ""
            }
          ]
        },
        logicalRequest: {
          path: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U25\u6574\u8F6E\u5BA1\u67E5/boundary509/contracts/five-role.bundle.schema.json",
          pointer: "/$defs/logical-AV458-739a24c1e0b10a4246f1",
          sha256: "4003579f9173a7be95d18bbadc2f1975ffd67e03d8084a21858189410ec433d7",
          schema: {
            type: "object",
            additionalProperties: false,
            properties: {
              schemaVersion: {
                const: "mes.logical-business.design.509.1"
              },
              actionVariantKey: {
                const: "AV458-739a24c1e0b10a4246f1"
              },
              commandCode: {
                const: "order.reviseDraft"
              },
              business: {
                type: "object",
                additionalProperties: false,
                properties: {
                  schemaVersion: {
                    const: "chain436-business.1"
                  },
                  tenantId: {
                    type: "string",
                    format: "uuid"
                  },
                  actorId: {
                    type: "string",
                    format: "uuid"
                  },
                  entryCode: {
                    const: "order.reviseDraft"
                  },
                  wireVersion: {
                    const: "u22-sales-engineering-plan.design.1"
                  },
                  business: {
                    type: "object",
                    additionalProperties: false,
                    properties: {
                      businessDate: {
                        type: "string",
                        format: "date",
                        description: "\u4E3B\u4F53\u7ECF\u8425\u65E5\u5386\u4E1A\u52A1\u65E5\uFF1B\u4E0D\u4F1A\u51B3\u5B9Acreated_at\u5206\u533A"
                      },
                      reason: {
                        type: "string",
                        minLength: 1,
                        maxLength: 2e3,
                        description: "\u539F\u56E0\uFF1B\u5BA1\u6279\u548C\u5BA1\u8BA1\u7528\u9014"
                      },
                      payload: {
                        type: "object",
                        additionalProperties: false,
                        properties: {
                          legalEntity: {
                            type: "object",
                            additionalProperties: false,
                            properties: {
                              id: {
                                type: "string",
                                format: "uuid",
                                description: "\u4E1A\u52A1\u5BF9\u8C61ID"
                              },
                              expectedVersion: {
                                type: "string",
                                minLength: 1,
                                maxLength: 19,
                                pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                                description: "\u8BFB\u53D6\u65F6\u5BF9\u8C61\u7248\u672C\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                              }
                            },
                            required: [
                              "id",
                              "expectedVersion"
                            ]
                          },
                          site: {
                            type: "object",
                            additionalProperties: false,
                            properties: {
                              id: {
                                type: "string",
                                format: "uuid",
                                description: "\u4E1A\u52A1\u5BF9\u8C61ID"
                              },
                              expectedVersion: {
                                type: "string",
                                minLength: 1,
                                maxLength: 19,
                                pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                                description: "\u8BFB\u53D6\u65F6\u5BF9\u8C61\u7248\u672C\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                              }
                            },
                            required: [
                              "id",
                              "expectedVersion"
                            ]
                          },
                          customer: {
                            type: "object",
                            additionalProperties: false,
                            properties: {
                              id: {
                                type: "string",
                                format: "uuid",
                                description: "\u4E1A\u52A1\u5BF9\u8C61ID"
                              },
                              expectedVersion: {
                                type: "string",
                                minLength: 1,
                                maxLength: 19,
                                pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                                description: "\u8BFB\u53D6\u65F6\u5BF9\u8C61\u7248\u672C\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                              }
                            },
                            required: [
                              "id",
                              "expectedVersion"
                            ]
                          },
                          customerOrderNo: {
                            type: "string",
                            minLength: 1,
                            maxLength: 2e3,
                            description: "\u5BA2\u6237\u6765\u6E90\u53F7"
                          },
                          orderedOn: {
                            type: "string",
                            format: "date",
                            description: "\u5BA2\u6237\u8BA2\u5355\u65E5\u671F"
                          },
                          currencyCode: {
                            type: "string",
                            pattern: "^[A-Z]{3}$",
                            description: "\u5DF2\u542F\u7528\u8D27\u5E01\u4EE3\u7801\uFF0C\u4E0D\u6309\u6D4F\u89C8\u5668\u8BED\u8A00\u731C\u5E01\u79CD"
                          },
                          lines: {
                            type: "array",
                            minItems: 1,
                            maxItems: 500,
                            items: {
                              type: "object",
                              additionalProperties: false,
                              properties: {
                                clientLineKey: {
                                  type: "string",
                                  minLength: 1,
                                  maxLength: 2e3,
                                  description: "\u7A33\u5B9A\u8349\u7A3F\u884C\u952E\uFF0C\u91CD\u590D\u62D2\u7EDD"
                                },
                                item: {
                                  type: "object",
                                  additionalProperties: false,
                                  properties: {
                                    id: {
                                      type: "string",
                                      format: "uuid",
                                      description: "\u4E1A\u52A1\u5BF9\u8C61ID"
                                    },
                                    expectedVersion: {
                                      type: "string",
                                      minLength: 1,
                                      maxLength: 19,
                                      pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                                      description: "\u8BFB\u53D6\u65F6\u5BF9\u8C61\u7248\u672C\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                                    }
                                  },
                                  required: [
                                    "id",
                                    "expectedVersion"
                                  ]
                                },
                                specRevision: {
                                  type: "object",
                                  additionalProperties: false,
                                  properties: {
                                    id: {
                                      type: "string",
                                      format: "uuid",
                                      description: "\u4E1A\u52A1\u5BF9\u8C61ID"
                                    },
                                    expectedVersion: {
                                      type: "string",
                                      minLength: 1,
                                      maxLength: 19,
                                      pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                                      description: "\u8BFB\u53D6\u65F6\u5BF9\u8C61\u7248\u672C\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                                    }
                                  },
                                  required: [
                                    "id",
                                    "expectedVersion"
                                  ]
                                },
                                quantity: {
                                  type: "object",
                                  additionalProperties: false,
                                  properties: {
                                    value: {
                                      type: "string",
                                      pattern: "^(?:0|[1-9][0-9]{0,13})(?:\\.[0-9]{1,6})?$",
                                      not: {
                                        pattern: "^0(?:\\.0+)?$"
                                      }
                                    },
                                    uomId: {
                                      type: "string",
                                      format: "uuid"
                                    }
                                  },
                                  required: [
                                    "value",
                                    "uomId"
                                  ]
                                },
                                dueOn: {
                                  type: "string",
                                  format: "date",
                                  description: "\u8BE5\u884C\u4EA4\u671F"
                                },
                                pricePolicyRevision: {
                                  type: "object",
                                  additionalProperties: false,
                                  properties: {
                                    id: {
                                      type: "string",
                                      format: "uuid",
                                      description: "\u4E1A\u52A1\u5BF9\u8C61ID"
                                    },
                                    expectedVersion: {
                                      type: "string",
                                      minLength: 1,
                                      maxLength: 19,
                                      pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                                      description: "\u8BFB\u53D6\u65F6\u5BF9\u8C61\u7248\u672C\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                                    }
                                  },
                                  required: [
                                    "id",
                                    "expectedVersion"
                                  ]
                                },
                                expectedUnitPrice: {
                                  type: "string",
                                  pattern: "^(?:0|[1-9][0-9]{0,11})(?:\\.[0-9]{1,8})?$",
                                  description: "\u62A5\u4EF7/\u5546\u4E1A\u6761\u6B3E\u516B\u4F4D\u771F\u5B9E\u5019\u9009\u5355\u4F4D\u4EF7\uFF0C\u4E0D\u9759\u9ED8\u541E\u7B2C\u4E94\u4F4D"
                                },
                                taxRate: {
                                  type: "string",
                                  pattern: "^(?:0(?:\\.[0-9]{1,6})?|1(?:\\.0{1,6})?)$"
                                },
                                priceBasis: {
                                  type: "string",
                                  enum: [
                                    "per_uom",
                                    "piece",
                                    "weight",
                                    "length",
                                    "fixed_total"
                                  ],
                                  description: "\u8BA1\u4EF7\u91CF\u7EF4\u5EA6"
                                },
                                pricingMode: {
                                  type: "string",
                                  enum: [
                                    "unit",
                                    "fixed_total"
                                  ]
                                },
                                priceUomId: {
                                  type: "string",
                                  format: "uuid"
                                },
                                taxBasis: {
                                  type: "string",
                                  enum: [
                                    "inclusive",
                                    "exclusive"
                                  ]
                                },
                                expectedTotalAmount: {
                                  type: "string",
                                  pattern: "^(?:0|[1-9][0-9]{0,15})(?:\\.[0-9]{1,4})?$"
                                },
                                amountPolicyRevisionId: {
                                  type: "string",
                                  format: "uuid"
                                }
                              },
                              required: [
                                "clientLineKey",
                                "item",
                                "quantity",
                                "dueOn",
                                "taxRate",
                                "priceBasis",
                                "pricingMode",
                                "taxBasis"
                              ],
                              oneOf: [
                                {
                                  properties: {
                                    pricingMode: {
                                      const: "unit"
                                    },
                                    priceBasis: {
                                      enum: [
                                        "per_uom",
                                        "piece",
                                        "weight",
                                        "length"
                                      ]
                                    }
                                  },
                                  required: [
                                    "expectedUnitPrice",
                                    "priceUomId",
                                    "pricePolicyRevision"
                                  ],
                                  not: {
                                    anyOf: [
                                      {
                                        required: [
                                          "expectedTotalAmount"
                                        ]
                                      },
                                      {
                                        required: [
                                          "amountPolicyRevisionId"
                                        ]
                                      }
                                    ]
                                  }
                                },
                                {
                                  properties: {
                                    pricingMode: {
                                      const: "fixed_total"
                                    },
                                    priceBasis: {
                                      const: "fixed_total"
                                    }
                                  },
                                  required: [
                                    "expectedTotalAmount",
                                    "amountPolicyRevisionId"
                                  ],
                                  not: {
                                    anyOf: [
                                      {
                                        required: [
                                          "expectedUnitPrice"
                                        ]
                                      },
                                      {
                                        required: [
                                          "priceUomId"
                                        ]
                                      },
                                      {
                                        required: [
                                          "pricePolicyRevision"
                                        ]
                                      }
                                    ]
                                  }
                                }
                              ]
                            },
                            description: "\u5B8C\u6574\u8BA2\u5355\u884C"
                          },
                          customerEvidenceRevisionIds: {
                            type: "array",
                            minItems: 1,
                            maxItems: 500,
                            items: {
                              type: "string",
                              format: "uuid",
                              description: "\u53D7\u6743\u4E14\u5DF2\u5B8C\u6210\u4E0A\u4F20\u7684\u6587\u4EF6\u4FEE\u8BA2ID"
                            },
                            description: "\u8BC1\u636E\u6587\u4EF6\u4FEE\u8BA2\uFF0C\u670D\u52A1\u5668\u67E5\u6458\u8981\u53CA\u8BBF\u95EE\u8303\u56F4"
                          },
                          draftPolicyRevisionId: {
                            type: "string",
                            format: "uuid",
                            description: "\u672C\u57DF\u8349\u7A3F\u7ED3\u6784\u53CA\u9A8C\u8BC1\u653F\u7B56"
                          },
                          draft: {
                            type: "object",
                            additionalProperties: false,
                            properties: {
                              id: {
                                type: "string",
                                format: "uuid",
                                description: "\u4E1A\u52A1\u5BF9\u8C61ID"
                              },
                              expectedVersion: {
                                type: "string",
                                minLength: 1,
                                maxLength: 19,
                                pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                                description: "\u8BFB\u53D6\u65F6\u5BF9\u8C61\u7248\u672C\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                              }
                            },
                            required: [
                              "id",
                              "expectedVersion"
                            ]
                          },
                          contentDigest: {
                            type: "string",
                            pattern: "^[0-9a-f]{64}$",
                            description: "\u66FF\u4EE3\u5B8C\u6574\u6B63\u6587\u6458\u8981"
                          }
                        },
                        required: [
                          "legalEntity",
                          "site",
                          "customer",
                          "customerOrderNo",
                          "orderedOn",
                          "currencyCode",
                          "lines",
                          "customerEvidenceRevisionIds",
                          "draftPolicyRevisionId",
                          "draft",
                          "contentDigest"
                        ]
                      }
                    },
                    required: [
                      "businessDate",
                      "reason",
                      "payload"
                    ],
                    title: "\u9500\u552E\u8BA2\u5355\u5B8C\u6574\u4FEE\u6539\u8349\u7A3F\u8BF7\u6C42"
                  },
                  captureDependentProofsAllowed: {
                    const: false
                  }
                },
                required: [
                  "schemaVersion",
                  "tenantId",
                  "actorId",
                  "entryCode",
                  "wireVersion",
                  "business",
                  "captureDependentProofsAllowed"
                ],
                $id: "urn:mrpmes:chain436:business.order.reviseDraft",
                $schema: "https://json-schema.org/draft/2020-12/schema"
              }
            },
            required: [
              "schemaVersion",
              "actionVariantKey",
              "commandCode",
              "business"
            ],
            $id: "urn:mrpmes:boundary509:logical-AV458-739a24c1e0b10a4246f1",
            $schema: "https://json-schema.org/draft/2020-12/schema"
          },
          referenceTrace: [
            {
              path: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U25\u6574\u8F6E\u5BA1\u67E5/boundary509/contracts/five-role.bundle.schema.json",
              pointer: "/$defs/logical-AV458-739a24c1e0b10a4246f1/properties/business",
              ref: "urn:mrpmes:chain436:business.order.reviseDraft",
              targetPath: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U21\u5B8C\u6574\u5951\u7EA6/chain436/contracts/business.order.reviseDraft.schema.json",
              targetPointer: ""
            }
          ]
        },
        nativeRequest: {
          path: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U25\u6574\u8F6E\u5BA1\u67E5/native489/contracts/future139.entry.bundle.schema.json",
          pointer: "/$defs/8e338d4a82047ca645fd4eb3/$defs/n0a4cbf76499e00c60cbd4579",
          sha256: "aa431decc89abee23b765bf43c376747dc5678e321169757c3a8aec96532179c",
          schema: {
            type: "object",
            additionalProperties: false,
            properties: {
              schemaVersion: {
                const: "u22-chain436-native.design.1.native464"
              },
              idempotencyKey: {
                type: "string",
                minLength: 1,
                maxLength: 128
              },
              businessDate: {
                type: "string",
                format: "date",
                description: "\u4E3B\u4F53\u7ECF\u8425\u65E5\u5386\u4E1A\u52A1\u65E5\uFF1B\u4E0D\u4F1A\u51B3\u5B9Acreated_at\u5206\u533A"
              },
              reason: {
                type: "string",
                minLength: 1,
                maxLength: 2e3,
                description: "\u539F\u56E0\uFF1B\u5BA1\u6279\u548C\u5BA1\u8BA1\u7528\u9014"
              },
              approvalRef: {
                type: "string",
                format: "uuid",
                description: "\u670D\u52A1\u7AEF\u6838\u9A8C\u7684\u6279\u51C6\u8EAB\u4EFD"
              },
              dependencySnapshotId: {
                type: "string",
                format: "uuid",
                description: "\u8DE8\u5BF9\u8C61\u8BFB\u53D6\u5FEB\u7167\u8EAB\u4EFD"
              },
              payload: {
                type: "object",
                additionalProperties: false,
                properties: {
                  legalEntity: {
                    type: "object",
                    additionalProperties: false,
                    properties: {
                      id: {
                        type: "string",
                        format: "uuid",
                        description: "\u4E1A\u52A1\u5BF9\u8C61ID"
                      },
                      expectedVersion: {
                        type: "string",
                        minLength: 1,
                        maxLength: 19,
                        pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                        description: "\u8BFB\u53D6\u65F6\u5BF9\u8C61\u7248\u672C\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                      }
                    },
                    required: [
                      "id",
                      "expectedVersion"
                    ]
                  },
                  site: {
                    type: "object",
                    additionalProperties: false,
                    properties: {
                      id: {
                        type: "string",
                        format: "uuid",
                        description: "\u4E1A\u52A1\u5BF9\u8C61ID"
                      },
                      expectedVersion: {
                        type: "string",
                        minLength: 1,
                        maxLength: 19,
                        pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                        description: "\u8BFB\u53D6\u65F6\u5BF9\u8C61\u7248\u672C\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                      }
                    },
                    required: [
                      "id",
                      "expectedVersion"
                    ]
                  },
                  customer: {
                    type: "object",
                    additionalProperties: false,
                    properties: {
                      id: {
                        type: "string",
                        format: "uuid",
                        description: "\u4E1A\u52A1\u5BF9\u8C61ID"
                      },
                      expectedVersion: {
                        type: "string",
                        minLength: 1,
                        maxLength: 19,
                        pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                        description: "\u8BFB\u53D6\u65F6\u5BF9\u8C61\u7248\u672C\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                      }
                    },
                    required: [
                      "id",
                      "expectedVersion"
                    ]
                  },
                  customerOrderNo: {
                    type: "string",
                    minLength: 1,
                    maxLength: 2e3,
                    description: "\u5BA2\u6237\u6765\u6E90\u53F7"
                  },
                  orderedOn: {
                    type: "string",
                    format: "date",
                    description: "\u5BA2\u6237\u8BA2\u5355\u65E5\u671F"
                  },
                  currencyCode: {
                    type: "string",
                    pattern: "^[A-Z]{3}$",
                    description: "\u5DF2\u542F\u7528\u8D27\u5E01\u4EE3\u7801\uFF0C\u4E0D\u6309\u6D4F\u89C8\u5668\u8BED\u8A00\u731C\u5E01\u79CD"
                  },
                  lines: {
                    type: "array",
                    minItems: 1,
                    maxItems: 500,
                    items: {
                      type: "object",
                      additionalProperties: false,
                      properties: {
                        clientLineKey: {
                          type: "string",
                          minLength: 1,
                          maxLength: 2e3,
                          description: "\u7A33\u5B9A\u8349\u7A3F\u884C\u952E\uFF0C\u91CD\u590D\u62D2\u7EDD"
                        },
                        item: {
                          type: "object",
                          additionalProperties: false,
                          properties: {
                            id: {
                              type: "string",
                              format: "uuid",
                              description: "\u4E1A\u52A1\u5BF9\u8C61ID"
                            },
                            expectedVersion: {
                              type: "string",
                              minLength: 1,
                              maxLength: 19,
                              pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                              description: "\u8BFB\u53D6\u65F6\u5BF9\u8C61\u7248\u672C\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                            }
                          },
                          required: [
                            "id",
                            "expectedVersion"
                          ]
                        },
                        specRevision: {
                          type: "object",
                          additionalProperties: false,
                          properties: {
                            id: {
                              type: "string",
                              format: "uuid",
                              description: "\u4E1A\u52A1\u5BF9\u8C61ID"
                            },
                            expectedVersion: {
                              type: "string",
                              minLength: 1,
                              maxLength: 19,
                              pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                              description: "\u8BFB\u53D6\u65F6\u5BF9\u8C61\u7248\u672C\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                            }
                          },
                          required: [
                            "id",
                            "expectedVersion"
                          ]
                        },
                        quantity: {
                          type: "object",
                          additionalProperties: false,
                          properties: {
                            value: {
                              type: "string",
                              pattern: "^(?:0|[1-9][0-9]{0,13})(?:\\.[0-9]{1,6})?$",
                              not: {
                                pattern: "^0(?:\\.0+)?$"
                              }
                            },
                            uomId: {
                              type: "string",
                              format: "uuid"
                            }
                          },
                          required: [
                            "value",
                            "uomId"
                          ]
                        },
                        dueOn: {
                          type: "string",
                          format: "date",
                          description: "\u8BE5\u884C\u4EA4\u671F"
                        },
                        pricePolicyRevision: {
                          type: "object",
                          additionalProperties: false,
                          properties: {
                            id: {
                              type: "string",
                              format: "uuid",
                              description: "\u4E1A\u52A1\u5BF9\u8C61ID"
                            },
                            expectedVersion: {
                              type: "string",
                              minLength: 1,
                              maxLength: 19,
                              pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                              description: "\u8BFB\u53D6\u65F6\u5BF9\u8C61\u7248\u672C\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                            }
                          },
                          required: [
                            "id",
                            "expectedVersion"
                          ]
                        },
                        expectedUnitPrice: {
                          type: "string",
                          pattern: "^(?:0|[1-9][0-9]{0,11})(?:\\.[0-9]{1,8})?$",
                          description: "\u62A5\u4EF7/\u5546\u4E1A\u6761\u6B3E\u516B\u4F4D\u771F\u5B9E\u5019\u9009\u5355\u4F4D\u4EF7\uFF0C\u4E0D\u9759\u9ED8\u541E\u7B2C\u4E94\u4F4D"
                        },
                        taxRate: {
                          type: "string",
                          pattern: "^(?:0(?:\\.[0-9]{1,6})?|1(?:\\.0{1,6})?)$"
                        },
                        priceBasis: {
                          type: "string",
                          enum: [
                            "per_uom",
                            "piece",
                            "weight",
                            "length",
                            "fixed_total"
                          ],
                          description: "\u8BA1\u4EF7\u91CF\u7EF4\u5EA6"
                        },
                        pricingMode: {
                          type: "string",
                          enum: [
                            "unit",
                            "fixed_total"
                          ]
                        },
                        priceUomId: {
                          type: "string",
                          format: "uuid"
                        },
                        taxBasis: {
                          type: "string",
                          enum: [
                            "inclusive",
                            "exclusive"
                          ]
                        },
                        expectedTotalAmount: {
                          type: "string",
                          pattern: "^(?:0|[1-9][0-9]{0,15})(?:\\.[0-9]{1,4})?$"
                        },
                        amountPolicyRevisionId: {
                          type: "string",
                          format: "uuid"
                        }
                      },
                      required: [
                        "clientLineKey",
                        "item",
                        "quantity",
                        "dueOn",
                        "taxRate",
                        "priceBasis",
                        "pricingMode",
                        "taxBasis"
                      ],
                      oneOf: [
                        {
                          properties: {
                            pricingMode: {
                              const: "unit"
                            },
                            priceBasis: {
                              enum: [
                                "per_uom",
                                "piece",
                                "weight",
                                "length"
                              ]
                            }
                          },
                          required: [
                            "expectedUnitPrice",
                            "priceUomId",
                            "pricePolicyRevision"
                          ],
                          not: {
                            anyOf: [
                              {
                                required: [
                                  "expectedTotalAmount"
                                ]
                              },
                              {
                                required: [
                                  "amountPolicyRevisionId"
                                ]
                              }
                            ]
                          }
                        },
                        {
                          properties: {
                            pricingMode: {
                              const: "fixed_total"
                            },
                            priceBasis: {
                              const: "fixed_total"
                            }
                          },
                          required: [
                            "expectedTotalAmount",
                            "amountPolicyRevisionId"
                          ],
                          not: {
                            anyOf: [
                              {
                                required: [
                                  "expectedUnitPrice"
                                ]
                              },
                              {
                                required: [
                                  "priceUomId"
                                ]
                              },
                              {
                                required: [
                                  "pricePolicyRevision"
                                ]
                              }
                            ]
                          }
                        }
                      ]
                    },
                    description: "\u5B8C\u6574\u8BA2\u5355\u884C"
                  },
                  customerEvidenceRevisionIds: {
                    type: "array",
                    minItems: 1,
                    maxItems: 500,
                    items: {
                      type: "string",
                      format: "uuid",
                      description: "\u53D7\u6743\u4E14\u5DF2\u5B8C\u6210\u4E0A\u4F20\u7684\u6587\u4EF6\u4FEE\u8BA2ID"
                    },
                    description: "\u8BC1\u636E\u6587\u4EF6\u4FEE\u8BA2\uFF0C\u670D\u52A1\u5668\u67E5\u6458\u8981\u53CA\u8BBF\u95EE\u8303\u56F4"
                  },
                  draftPolicyRevisionId: {
                    type: "string",
                    format: "uuid",
                    description: "\u672C\u57DF\u8349\u7A3F\u7ED3\u6784\u53CA\u9A8C\u8BC1\u653F\u7B56"
                  },
                  draft: {
                    type: "object",
                    additionalProperties: false,
                    properties: {
                      id: {
                        type: "string",
                        format: "uuid",
                        description: "\u4E1A\u52A1\u5BF9\u8C61ID"
                      },
                      expectedVersion: {
                        type: "string",
                        minLength: 1,
                        maxLength: 19,
                        pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                        description: "\u8BFB\u53D6\u65F6\u5BF9\u8C61\u7248\u672C\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                      }
                    },
                    required: [
                      "id",
                      "expectedVersion"
                    ]
                  },
                  contentDigest: {
                    type: "string",
                    pattern: "^[0-9a-f]{64}$",
                    description: "\u66FF\u4EE3\u5B8C\u6574\u6B63\u6587\u6458\u8981"
                  }
                },
                required: [
                  "legalEntity",
                  "site",
                  "customer",
                  "customerOrderNo",
                  "orderedOn",
                  "currencyCode",
                  "lines",
                  "customerEvidenceRevisionIds",
                  "draftPolicyRevisionId",
                  "draft",
                  "contentDigest"
                ]
              }
            },
            required: [
              "schemaVersion",
              "idempotencyKey",
              "businessDate",
              "reason",
              "payload"
            ],
            title: "\u9500\u552E\u8BA2\u5355\u5B8C\u6574\u4FEE\u6539\u8349\u7A3F\u8BF7\u6C42"
          },
          referenceTrace: [
            {
              path: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U25\u6574\u8F6E\u5BA1\u67E5/native489/contracts/future139.entry.bundle.schema.json",
              pointer: "/$defs/721a9be334d886d9fdfb1be6/properties/nativeInput",
              ref: "urn:mrpmes:native489:fork:8e338d4a82047ca645fd4eb3#/$defs/n0a9ed5a4d8cb4324101b7f45",
              targetPath: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U25\u6574\u8F6E\u5BA1\u67E5/native489/contracts/future139.entry.bundle.schema.json",
              targetPointer: "/$defs/8e338d4a82047ca645fd4eb3/$defs/n0a9ed5a4d8cb4324101b7f45"
            },
            {
              path: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U25\u6574\u8F6E\u5BA1\u67E5/native489/contracts/future139.entry.bundle.schema.json",
              pointer: "/$defs/8e338d4a82047ca645fd4eb3/$defs/n0a9ed5a4d8cb4324101b7f45/properties/nativeRequest",
              ref: "urn:mrpmes:native489:fork:8e338d4a82047ca645fd4eb3#/$defs/n0a4cbf76499e00c60cbd4579",
              targetPath: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U25\u6574\u8F6E\u5BA1\u67E5/native489/contracts/future139.entry.bundle.schema.json",
              targetPointer: "/$defs/8e338d4a82047ca645fd4eb3/$defs/n0a4cbf76499e00c60cbd4579"
            }
          ]
        },
        nativeResponse: {
          path: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U25\u6574\u8F6E\u5BA1\u67E5/boundary509/contracts/five-role.bundle.schema.json",
          pointer: "/$defs/output-5d1eca6be5a506acfce2a405/$defs/nb7bf9cd02d5ab81db79d8738",
          sha256: "4003579f9173a7be95d18bbadc2f1975ffd67e03d8084a21858189410ec433d7",
          schema: {
            type: "object",
            additionalProperties: false,
            properties: {
              status: {
                const: "completed"
              },
              receipt: {
                type: "object",
                additionalProperties: false,
                properties: {
                  receiptId: {
                    type: "string",
                    format: "uuid",
                    description: "\u5168\u65F6\u95F4\u7A33\u5B9A\u547D\u4EE4\u56DE\u6267ID"
                  },
                  commandCode: {
                    const: "order.reviseDraft"
                  },
                  idempotencyKey: {
                    type: "string",
                    minLength: 1,
                    maxLength: 2e3,
                    description: "\u539F\u59CB\u547D\u4EE4\u952E"
                  },
                  resultKind: {
                    const: "draft"
                  },
                  completedAt: {
                    type: "string",
                    format: "date-time",
                    pattern: "(?:Z|[+-][0-9]{2}:[0-9]{2})$",
                    description: "\u670D\u52A1\u7AEF\u5B8C\u6210\u65F6\u95F4"
                  },
                  replayed: {
                    type: "boolean"
                  },
                  affectedObjects: {
                    type: "array",
                    minItems: 1,
                    maxItems: 500,
                    items: {
                      type: "object",
                      additionalProperties: false,
                      properties: {
                        objectType: {
                          type: "string",
                          minLength: 1,
                          maxLength: 2e3,
                          description: "\u6CE8\u518C\u5BF9\u8C61\u7C7B\u578B"
                        },
                        objectId: {
                          type: "string",
                          format: "uuid",
                          description: "\u5BF9\u8C61ID"
                        },
                        version: {
                          type: "string",
                          minLength: 1,
                          maxLength: 19,
                          pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                          description: "\u63D0\u4EA4\u540E\u7684\u7248\u672C\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                        }
                      },
                      required: [
                        "objectType",
                        "objectId",
                        "version"
                      ]
                    },
                    description: "\u53EA\u8FD4\u56DE\u6709\u6743\u8BFB\u53D6\u7684\u5BF9\u8C61\u6458\u8981"
                  }
                },
                required: [
                  "receiptId",
                  "commandCode",
                  "idempotencyKey",
                  "resultKind",
                  "completedAt",
                  "replayed",
                  "affectedObjects"
                ]
              },
              result: {
                type: "object",
                additionalProperties: false,
                properties: {
                  draftId: {
                    type: "string",
                    format: "uuid",
                    description: "\u9886\u57DF\u8349\u7A3F"
                  },
                  draftVersion: {
                    type: "string",
                    minLength: 1,
                    maxLength: 19,
                    pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                    description: "\u5F53\u524D\u8349\u7A3F\u7248\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                  },
                  state: {
                    const: "draft"
                  }
                },
                required: [
                  "draftId",
                  "draftVersion",
                  "state"
                ]
              }
            },
            required: [
              "status",
              "receipt",
              "result"
            ],
            title: "\u9500\u552E\u8BA2\u5355\u5B8C\u6574\u4FEE\u6539\u8349\u7A3F\u54CD\u5E94"
          },
          referenceTrace: [
            {
              path: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U25\u6574\u8F6E\u5BA1\u67E5/envelope428/contracts/592-five-role-and-domain-result.bundle.schema.json",
              pointer: "/$defs/domain-response-AV458-739a24c1e0b10a4246f1/properties/nativeResult/properties/nativeResponse",
              ref: "urn:mrpmes:boundary509:output-5d1eca6be5a506acfce2a405#/$defs/nb7bf9cd02d5ab81db79d8738",
              targetPath: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U25\u6574\u8F6E\u5BA1\u67E5/boundary509/contracts/five-role.bundle.schema.json",
              targetPointer: "/$defs/output-5d1eca6be5a506acfce2a405/$defs/nb7bf9cd02d5ab81db79d8738"
            }
          ]
        },
        nativeBusinessResult: {
          path: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U25\u6574\u8F6E\u5BA1\u67E5/boundary509/contracts/five-role.bundle.schema.json",
          pointer: "/$defs/output-5d1eca6be5a506acfce2a405/$defs/nb7bf9cd02d5ab81db79d8738/properties/result",
          sha256: "4003579f9173a7be95d18bbadc2f1975ffd67e03d8084a21858189410ec433d7",
          schema: {
            type: "object",
            additionalProperties: false,
            properties: {
              draftId: {
                type: "string",
                format: "uuid",
                description: "\u9886\u57DF\u8349\u7A3F"
              },
              draftVersion: {
                type: "string",
                minLength: 1,
                maxLength: 19,
                pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                description: "\u5F53\u524D\u8349\u7A3F\u7248\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
              },
              state: {
                const: "draft"
              }
            },
            required: [
              "draftId",
              "draftVersion",
              "state"
            ]
          },
          referenceTrace: []
        }
      },
      selectionChain: [
        {
          path: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U25\u6574\u8F6E\u5BA1\u67E5/domainReview516/\u4E3B\u4EE3\u7406\u96C6\u4E2D\u5408\u5E76/213\u51C6\u786E\u91C7\u7528\u53CA\u5168613\u8EAB\u4EFD\u5019\u9009516.json",
          pointer: "/entries/15",
          sha256: "85db1bcf7e3a1d33207c9c41d11dcfa29b3abba400b15846c0a8dca7fa4dd0ee"
        },
        {
          path: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U25\u6574\u8F6E\u5BA1\u67E5/domainReview515/\u4E3B\u4EE3\u7406\u8D22\u52A1\u51C6\u786E\u9009\u62E9/213\u539F\u5355\u5143\u51C6\u786E\u8BBE\u8BA1\u91C7\u7528\u4E0E\u5269\u4F59213\u76EE\u5F55515.json",
          pointer: "/entries/15",
          sha256: "169d44c889664307eca6c2c73167208194efaa5420017f9952d8e06d9c2078ca"
        },
        {
          path: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U25\u6574\u8F6E\u5BA1\u67E5/domainReview515/\u4E3B\u4EE3\u7406\u8D22\u52A1\u51C6\u786E\u9009\u62E9/213\u539F\u5355\u5143\u51C6\u786E\u8BBE\u8BA1\u91C7\u7528\u4E0E\u5269\u4F59213\u76EE\u5F55515.json",
          pointer: "/overrides/69",
          sha256: "169d44c889664307eca6c2c73167208194efaa5420017f9952d8e06d9c2078ca"
        },
        {
          path: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U25\u6574\u8F6E\u5BA1\u67E5/domainReview515/P1-\u9700\u6C42\u8BA2\u5355\u5DE5\u7A0B75/75\u51C6\u786E\u5165\u53E3\u4E1A\u52A1\u6765\u6E90\u5199\u8005\u5C97\u4F4D\u7CBE\u7B80\u76EE\u5F55515.json",
          sha256: "87e368d6cab32c77d884933d1bbdc28bd0e073a3ccc856896c2dd54ee7d004d0",
          pointer: "/entries/15"
        },
        {
          path: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U25\u6574\u8F6E\u5BA1\u67E5/eventAdopt502/618\u5165\u53E3\u4EC548\u4E8B\u4EF6\u89D2\u8272\u4FEE\u6B63\u8BBE\u8BA1\u9009\u62E9502.json",
          sha256: "9f550d162fbe10c196d944da2089c4aab89c780386ea554939d3026e9a7786b1",
          pointer: "/entries/15"
        },
        {
          path: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U25\u6574\u8F6E\u5BA1\u67E5/finalReview517/\u4E3B\u4EE3\u7406\u96C6\u4E2D\u91C7\u7528/56\u5DE5\u4F5C\u533A613\u539F\u5355\u514322\u8F93\u51FA39\u77E5\u8BC6\u5E93\u73B0\u884C\u8054\u5408\u9009\u62E9517.json",
          pointer: "/pages/2/actualActions/1",
          sha256: "43eb7f622d64f1ddebfeaf2c93a9b14a006fa17348ce82c88eda1f6ae598282c"
        }
      ]
    }
  }
};

// docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/Q2/LOCAL订单闭环/根两红修后复测/原字节/docs/产品视觉交互设计/交互原型/src/domains/salesOrders/orderDraftHash.js
var ORDER_LOCAL_CODEC = "order-draft.local-json.1";
function canonicalOrder(value) {
  if (value === null || typeof value === "boolean") return JSON.stringify(value);
  if (typeof value === "string") {
    if (value.includes("\0") || /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/u.test(value)) throw Error("\u6587\u672C\u987B\u4E3A\u65E0NUL\u7684\u5B8C\u6574Unicode\u5B57\u7B26\u3002");
    return JSON.stringify(value);
  }
  if (typeof value === "number") {
    if (!Number.isFinite(value) || !Number.isSafeInteger(value)) throw Error("\u672C\u5730codec\u53EA\u63A5\u6536\u51C6\u786EJSON\u6574\u6570\uFF0C\u4E1A\u52A1\u6570\u91CF\u7528\u5B57\u7B26\u4E32\u3002");
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i++) if (!Object.hasOwn(value, i)) throw Error("\u6570\u7EC4\u6BCF\u4E2A\u4F4D\u7F6E\u987B\u4E3A\u660E\u786EJSON\u503C\uFF0C\u4E0D\u63A5\u6536\u7A00\u758F\u7A7A\u6D1E\u3002");
    return "[" + value.map(canonicalOrder).join(",") + "]";
  }
  if (value && typeof value === "object" && Object.getPrototypeOf(value) === Object.prototype) return "{" + Object.keys(value).sort().map((k) => canonicalOrder(k) + ":" + canonicalOrder(value[k])).join(",") + "}";
  throw Error("\u672C\u5730codec\u4EC5\u63A5\u6536\u660E\u786EJSON\u503C\u3002");
}
async function hashOrder(value) {
  const bytes = new TextEncoder().encode(canonicalOrder(value)), digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (n) => n.toString(16).padStart(2, "0")).join("");
}

// docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/Q2/LOCAL订单闭环/根两红修后复测/原字节/docs/产品视觉交互设计/交互原型/src/shared/calendarTime.js
function isCalendarDate(value) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || "");
  if (!m) return false;
  const [y, mo, d] = m.slice(1).map(Number), leap = y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0), days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return y > 0 && mo > 0 && mo <= 12 && d > 0 && d <= days[mo - 1];
}
function isOffsetDateTime(value) {
  const m = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})(?::(\d{2})(?:\.\d{1,9})?)?(Z|[+-]\d{2}:\d{2})$/.exec(value || "");
  return !!m && isCalendarDate(m[1]) && Number(m[2]) < 24 && Number(m[3]) < 60 && Number(m[4] || 0) < 60 && Number.isFinite(Date.parse(value));
}

// docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/Q2/LOCAL订单闭环/根两红修后复测/原字节/docs/产品视觉交互设计/交互原型/src/domains/salesOrders/orderDraftSchema.js
var eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
var obj = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
function orderSchemaErrors(schema, value, path = "$") {
  const e = [], test = (s, v) => orderSchemaErrors(s, v, path).length === 0;
  if (schema === false) return [path + ": false schema"];
  if (schema === true) return [];
  const allowed = /* @__PURE__ */ new Set(["$id", "$schema", "title", "description", "type", "const", "enum", "required", "properties", "additionalProperties", "items", "minItems", "maxItems", "minLength", "maxLength", "minimum", "pattern", "format", "allOf", "anyOf", "oneOf", "not", "if", "then"]);
  if (Object.keys(schema).some((k) => !allowed.has(k))) return [path + ": unsupported schema vocabulary"];
  if ("const" in schema && !eq(schema.const, value)) e.push(path + ": const");
  if (schema.enum && !schema.enum.some((v) => eq(v, value))) e.push(path + ": enum");
  if (schema.type) {
    const t = schema.type, ok = t === "object" ? obj(value) : t === "array" ? Array.isArray(value) : t === "integer" ? Number.isSafeInteger(value) : t === "null" ? value === null : typeof value === t;
    if (!ok) return [...e, path + ": " + t];
  }
  if (typeof value === "string") {
    const len = [...value].length;
    if (schema.minLength !== void 0 && len < schema.minLength || schema.maxLength !== void 0 && len > schema.maxLength) e.push(path + ": length");
    if (schema.pattern && !new RegExp(schema.pattern, "u").test(value)) e.push(path + ": pattern");
    if (schema.format === "uuid" && !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)) e.push(path + ": uuid");
    if (schema.format === "date" && !isCalendarDate(value) || schema.format === "date-time" && !isOffsetDateTime(value)) e.push(path + ": calendar/time");
  }
  if (typeof value === "number" && schema.minimum !== void 0 && value < schema.minimum) e.push(path + ": minimum");
  if (obj(value)) {
    for (const k of schema.required || []) if (!Object.hasOwn(value, k)) e.push(path + "." + k + ": required");
    for (const [k, v] of Object.entries(value)) {
      if (schema.properties && Object.hasOwn(schema.properties, k)) e.push(...orderSchemaErrors(schema.properties[k], v, path + "." + k));
      else if (schema.additionalProperties === false) e.push(path + "." + k + ": additional");
    }
  }
  if (Array.isArray(value)) {
    if (schema.minItems !== void 0 && value.length < schema.minItems || schema.maxItems !== void 0 && value.length > schema.maxItems) e.push(path + ": items count");
    for (let i = 0; i < value.length; i++) {
      if (!Object.hasOwn(value, i)) e.push(path + "[" + i + "]: missing array position");
      else if (schema.items) e.push(...orderSchemaErrors(schema.items, value[i], path + "[" + i + "]"));
    }
  }
  if (schema.allOf) for (const s of schema.allOf) e.push(...orderSchemaErrors(s, value, path));
  if (schema.anyOf && !schema.anyOf.some((s) => test(s, value))) e.push(path + ": anyOf");
  if (schema.oneOf && schema.oneOf.filter((s) => test(s, value)).length !== 1) e.push(path + ": oneOf");
  if (schema.not && test(schema.not, value)) e.push(path + ": not");
  if (schema.if && test(schema.if, value) && schema.then) e.push(...orderSchemaErrors(schema.then, value, path));
  return e;
}

// docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/Q2/LOCAL订单闭环/根两红修后复测/原字节/docs/产品视觉交互设计/交互原型/src/domains/salesOrders/orderDraftSessionModel.js
var contexts = /* @__PURE__ */ new WeakMap();
var owners = /* @__PURE__ */ new WeakMap();
var states = /* @__PURE__ */ new WeakMap();
var uid = () => crypto.randomUUID();
var clone = (x) => structuredClone(x);
var freeze = (x) => {
  if (x && typeof x === "object") {
    Object.freeze(x);
    Object.values(x).forEach(freeze);
  }
  return x;
};
var eq2 = (a, b) => {
  try {
    return canonicalOrder(a) === canonicalOrder(b);
  } catch {
    return false;
  }
};
var object = (x) => x !== null && typeof x === "object" && !Array.isArray(x);
var MAX = 9223372036854775807n;
var orderDraftKinds = freeze({ mixed: "\u5355\u4EF7\u4E0E\u56FA\u5B9A\u603B\u989D\u4E24\u884C", unit_piece: "\u8BA1\u4EF6\u5355\u4EF7", unit_weight: "\u8BA1\u91CD\u5355\u4EF7", unit_length: "\u8BA1\u957F\u5355\u4EF7", fixed_total: "\u9650\u5B9A\u91CF\u56FA\u5B9A\u603B\u989D", long_keys: "\u539F\u5BA2\u6237\u53F7\u4E0E\u7A33\u5B9A\u884C\u952E2000\u5B57" });
var own = (s) => states.get(s)?.o;
var readable = (o) => !!o && o.reader && contexts.get(o.context)?.reader;
var observation = (c) => ({ epoch: c.epoch, reader: c.reader, state: c.state });
var href = (h) => h ? { id: h.id, expectedVersion: h.version } : null;
function invalidate(o) {
  o.prep++;
  o.read = null;
  o.confirmed = false;
}
function frame(o) {
  return { rev: o.rev, prep: o.prep, authority: o.authority, head: href(o.head), observed: href(o.observed), pending: o.pending?.key || null };
}
function fresh(s, o) {
  return !!o && states.has(s) && eq2(states.get(s).frame, frame(o));
}
function state(o, error2 = "", notice = "") {
  const s = freeze({ kind: "local_order_draft_state", error: error2, notice });
  states.set(s, { o, frame: clone(frame(o)) });
  return s;
}
function prepared(o) {
  const c = contexts.get(o.context);
  return readable(o) && c.state === "current" && o.read && o.read.rev === o.rev && o.read.authority === o.authority && eq2(o.read.source, observation(c));
}
async function createOrderSourceContext() {
  const record = (name, versionColumn = "row_version", extra = {}) => ({ id: uid(), version: "9007199254740993", name, versionColumn, ...extra });
  const tenantId = uid(), actorId = uid(), legalEntity = record("\u672C\u5730\u8BA2\u5355\u6CD5\u5F8B\u4E3B\u4F53", "version"), site = record("\u672C\u5730\u8BA2\u5355\u5382\u533A", "row_version", { legalEntityId: legalEntity.id });
  const source = { tenantId, actorId, legalEntity, site, customer: record("\u5408\u6210\u8BA2\u5355\u5BA2\u6237", "row_version", { isCustomer: true }), items: [], spec: record("\u5408\u6210\u56FA\u5B9A\u4EA7\u54C1\u89C4\u683C"), uoms: { piece: record("\u652F", "row_version", { dimension: "count", quantityPrecision: 0 }), kg: record("\u5343\u514B", "row_version", { dimension: "mass", quantityPrecision: 6 }), length: record("\u7C73", "row_version", { dimension: "length", quantityPrecision: 6 }) }, pricePolicy: record("\u672C\u5730\u5355\u4F4D\u8BA1\u4EF7\u653F\u7B56", "row_version", { physicalKind: "price_rule_revision", formalRegistryVerified: false }), amountPolicy: record("\u672C\u5730\u603B\u989D\u8BA1\u4EF7\u653F\u7B56", "not_registered_local_version"), draftPolicy: record("\u672C\u5730\u8BA2\u5355\u8349\u7A3F\u653F\u7B56", "not_registered_local_version", { allowedCurrencyCodes: ["CNY", "USD"], zeroDraftPriceAllowed: true }), origin: { kind: "local_source_examples", trusted137: false, enterpriseIssuer: false, registeredCodec: false, enterpriseUploadVerified: false } };
  source.items = [record("\u5408\u6210\u578B\u6750", "row_version", { uomId: source.uoms.piece.id }), record("\u5408\u6210\u539F\u94DD\u6599", "row_version", { uomId: source.uoms.kg.id }), record("\u5408\u6210\u5B9A\u957F\u6750\u6599", "row_version", { uomId: source.uoms.length.id })];
  source.localSourceDigest = await hashOrder(source);
  const handle = freeze({ kind: "order_local_sources" });
  contexts.set(handle, { source: freeze(source), reader: true, state: "current", epoch: 0, sequence: 0 });
  return handle;
}
function readOrderSources(handle) {
  const c = contexts.get(handle);
  return c && c.reader ? freeze(clone({ state: c.state, observation: observation(c), source: c.source })) : freeze({ state: c ? "denied" : "owner_ended", source: null });
}
function setOrderSourceScene(handle, patch) {
  const c = contexts.get(handle);
  if (!c) return false;
  if (typeof patch?.reader === "boolean") {
    c.reader = patch.reader;
    c.epoch++;
  }
  if (["current", "stale"].includes(patch?.state)) {
    c.state = patch.state;
    c.epoch++;
  }
  return true;
}
var ref = (x) => ({ id: x.id, expectedVersion: x.version });
function lineExample(p, kind, index) {
  const unit = kind === "unit_weight" ? "kg" : kind === "unit_length" ? "length" : "piece", item = p.items[unit === "kg" ? 1 : unit === "length" ? 2 : 0], total = kind === "fixed_total";
  return { clientLineKey: "\u672C\u5730\u8BA2\u5355\u884C-" + index, item: ref(item), ...index === 1 ? { specRevision: ref(p.spec) } : {}, quantity: { value: unit === "piece" ? "300.000000" : "300.000001", uomId: p.uoms[unit].id }, dueOn: "2026-11-30", taxRate: "0", pricingMode: total ? "fixed_total" : "unit", priceBasis: total ? "fixed_total" : unit === "kg" ? "weight" : unit === "length" ? "length" : "piece", taxBasis: "exclusive", ...total ? { expectedTotalAmount: "0.0000", amountPolicyRevisionId: p.amountPolicy.id } : { expectedUnitPrice: "12.12345678", priceUomId: p.uoms[unit].id, pricePolicyRevision: ref(p.pricePolicy) } };
}
async function startOrderDraft(context, { kind = "mixed" } = {}) {
  const c = contexts.get(context);
  if (!c || !c.reader || c.state !== "current" || !Object.hasOwn(orderDraftKinds, kind)) return { error: "\u5148\u53D6\u5F97\u53EF\u8BFB\u5F53\u524D\u6765\u6E90\uFF0C\u5E76\u9009\u5DF2\u58F0\u660E\u8BA2\u5355\u5206\u652F\u3002" };
  const p = c.source, sourceBefore = observation(c), number = ++c.sequence, clientOrderNo = kind === "long_keys" ? "\u5BA2".repeat(2e3 - String(number).length) + number : "LOCAL-CUSTOMER-ORDER-" + number;
  const body = { legalEntity: ref(p.legalEntity), site: ref(p.site), customer: ref(p.customer), customerOrderNo: clientOrderNo, orderedOn: "2026-10-28", currencyCode: "CNY", lines: (kind === "mixed" ? ["unit_piece", "fixed_total"] : [kind === "long_keys" ? "unit_piece" : kind]).map((k, i) => lineExample(p, k, i + 1)), customerEvidenceRevisionIds: [], draftPolicyRevisionId: p.draftPolicy.id };
  if (kind === "long_keys") body.lines[0].clientLineKey = "\u884C".repeat(1999) + "1";
  const content = { schema: "order-draft.local-customer-document.1", kind: "local_input_document", legalEntity: body.legalEntity, site: body.site, customer: body.customer, customerOrderNo: body.customerOrderNo, orderedOn: body.orderedOn, currencyCode: body.currencyCode, originalRequestedLines: clone(body.lines), meaning: "\u672C\u5E94\u7528\u65B0\u5EFA\u7684\u5408\u6210\u5BA2\u6237\u6765\u6E90\u6587\u4EF6\uFF1B\u5019\u9009\u6570\u91CF/\u4EF7\u683C\u4FEE\u8BA2\u4E0D\u6539\u539F\u5BA2\u6237\u6587\u4EF6\uFF0C\u4E0D\u8BC1\u660E\u5BA2\u6237\u5DF2\u540C\u610F\u3001\u771F\u5B9E\u4E0A\u4F20\u3001\u6279\u51C6\u6216\u786E\u8BA4\u3002" }, evidence = { id: uid(), name: "\u672C\u5730\u5BA2\u6237\u8BA2\u5355\u539F\u4EF6-" + number, content, contentDigest: await hashOrder(content), origin: "application_created_local_document", localFileComplete: true, enterpriseUploadVerified: false };
  if (!c.reader || c.state !== "current" || !eq2(sourceBefore, observation(c))) return { error: "\u5EFA\u7ACB\u672C\u5730\u6587\u4EF6\u671F\u95F4\u6765\u6E90\u6216\u8BFB\u53D6\u4EE3\u6B21\u53D8\u5316\uFF0C\u672A\u5EFA\u7ACB\u4E8B\u9879\u3002" };
  body.customerEvidenceRevisionIds = [evidence.id];
  const o = { context, sources: freeze({ ...clone(p), customerEvidence: [evidence] }), lineOrigins: new Map(body.lines.map((l) => [l.clientLineKey, l.item.id])), caseId: "\u8BA2\u5355\u4E8B\u9879" + number, localId: uid(), reader: true, author: true, authority: 0, rev: 0, prep: 0, input: { bodyText: JSON.stringify(body, null, 2), businessDate: "2026-10-28", reason: "\u6309\u672C\u5730\u5B8C\u6574\u5BA2\u6237\u539F\u4EF6\u7F16\u5236\u8BA2\u5355\u8349\u7A3F", delivery: "known" }, read: null, confirmed: false, head: null, observed: null, records: /* @__PURE__ */ new Map(), received: /* @__PURE__ */ new Set(), pending: null, inflight: false };
  owners.set(o, o);
  return state(o);
}
function updateOrderDraft(s, patch) {
  const o = own(s);
  if (!o) return { error: "\u539F\u8BA2\u5355\u62E5\u6709\u8005\u5DF2\u7ED3\u675F\u3002" };
  if (!fresh(s, o) || !readable(o) || !o.author || o.pending || o.inflight) return state(o, "\u5148\u6838\u5F53\u524D\u5E27\u3001\u6743\u9650\u53CA\u539F\u5F85\u6838\u4FDD\u5B58\u3002");
  if (!object(patch) || Object.entries(patch).some(([k, v]) => !["bodyText", "businessDate", "reason", "delivery"].includes(k) || typeof v !== "string" || k === "delivery" && !["known", "unknown"].includes(v))) return state(o, "\u53EA\u63A5\u53D7\u5B8C\u6574\u6B63\u6587\u3001\u4E1A\u52A1\u65E5\u3001\u539F\u56E0\u548C\u6295\u9012\u679A\u4E3E\u3002");
  const next = { ...o.input, ...patch };
  if (eq2(next, o.input)) return s;
  o.input = next;
  o.rev++;
  invalidate(o);
  return state(o);
}
function refreshOrderDraft(s) {
  const o = own(s);
  if (!readable(o)) return { error: "\u539F\u8BA2\u5355\u6765\u6E90\u6216\u8BFB\u53D6\u6743\u4E0D\u8DB3\u3002" };
  invalidate(o);
  return state(o);
}
function setOrderDraftAuthority(s, patch) {
  const o = own(s);
  if (!o) return { error: "\u539F\u62E5\u6709\u8005\u5DF2\u7ED3\u675F\u3002" };
  for (const key of ["reader", "author"]) if (typeof patch?.[key] === "boolean") o[key] = patch[key];
  o.authority++;
  invalidate(o);
  return state(o);
}
function parsed(o) {
  try {
    const body = JSON.parse(o.input.bodyText);
    canonicalOrder(body);
    return { body };
  } catch (e) {
    return { error: "\u5B8C\u6574\u8BA2\u5355JSON/\u5B57\u7B26\u65E0\u6548\uFF1A" + e.message };
  }
}
function orderDraftBodyErrors(body, s) {
  const o = own(s);
  if (!readable(o)) return ["\u5F53\u524D\u4E0D\u80FD\u8BFB\u53D6\u539F\u8BA2\u5355\u6765\u6E90\u3002"];
  const p = o.sources;
  try {
    canonicalOrder(body);
  } catch (e) {
    return [e.message];
  }
  const errors = orderSchemaErrors(orderDraftContractCatalog_default.identities.create.roles.nativeRequest.schema.properties.payload, body);
  if (errors.length) return errors;
  for (const key of ["legalEntity", "site", "customer"]) if (!eq2(body[key], ref(p[key]))) errors.push(key + "\uFF1A\u987B\u4E3A\u4ECA\u5929\u672C\u5730\u539F\u4EF6\u7684\u51C6\u786EID\u4E0E\u5B57\u7B26\u4E32CAS\u7248\u672C\u3002");
  if (body.customerOrderNo !== p.customerEvidence[0].content.customerOrderNo) errors.push("\u5BA2\u6237\u6765\u6E90\u53F7\u987B\u7B49\u672C\u4E8B\u9879\u539F\u6587\u4EF6\uFF1B\u66F4\u6362\u6765\u6E90\u53E6\u5EFA\u4E8B\u9879\uFF0C\u4E0D\u6539\u7B7E\u539F\u6587\u4EF6\u3002");
  if (!p.draftPolicy.allowedCurrencyCodes.includes(body.currencyCode)) errors.push("\u5E01\u79CD\u987B\u6709\u5DF2\u4EA4\u672C\u5730\u542F\u7528\u6765\u6E90\uFF0C\u4E0D\u6309\u8BED\u8A00\u731C\u5E01\u79CD\u3002");
  if (body.draftPolicyRevisionId !== p.draftPolicy.id) errors.push("\u8BA2\u5355\u8349\u7A3F\u653F\u7B56\u6765\u6E90\u4E0D\u7B26\u3002");
  if (body.customerEvidenceRevisionIds.some((id) => !p.customerEvidence.some((e) => e.id === id))) errors.push("\u987B\u5F15\u7528\u672C\u4E8B\u9879\u5B8C\u6574\u672C\u5730\u5BA2\u6237\u539F\u6587\u4EF6\uFF0C\u4E0D\u80FD\u4EE5\u5B64\u7ACBUUID\u8865\u8BC1\u636E\u3002");
  if (new Set(body.customerEvidenceRevisionIds).size !== body.customerEvidenceRevisionIds.length) errors.push("\u5BA2\u6237\u8BC1\u636E\u5F15\u7528\u91CD\u590D\u3002");
  const keys = /* @__PURE__ */ new Set();
  for (const l of body.lines) {
    if (keys.has(l.clientLineKey)) errors.push("\u7A33\u5B9A\u8BA2\u5355\u884C\u952E\u91CD\u590D\uFF0C\u4E0D\u5F97\u8986\u76D6\u6216\u622A\u77ED\u539F\u952E\u3002");
    keys.add(l.clientLineKey);
    const originalItem = o.lineOrigins.get(l.clientLineKey);
    if (originalItem && originalItem.toLowerCase() !== l.item.id.toLowerCase()) errors.push("DRAFT_SOURCE_CONFLICT\uFF1A\u540C\u4E00\u7A33\u5B9A\u884C\u952E\u4E0D\u80FD\u6539\u6307\u53E6\u4E00\u7269\u6599\uFF1B\u65B0\u6765\u6E90\u7528\u65B0\u884C\u952E\uFF0C\u4E0D\u6539\u7B7E\u539F\u884C\u3002");
    const item = p.items.find((x) => eq2(l.item, ref(x))), uom = Object.values(p.uoms).find((x) => x.id === l.quantity.uomId);
    if (!item) errors.push("\u7269\u6599\u987B\u7528\u672C\u5730\u539FID\u4E0E\u51C6\u786ECAS\u7248\u672C\u3002");
    if ("specRevision" in l && !eq2(l.specRevision, ref(p.spec))) errors.push("\u53EF\u9009\u89C4\u683C\u987B\u4E3A\u56FA\u5B9A\u539F\u4EF6\uFF1B\u7701\u7565\u4E0D\u8865NULL\u6216\u6CBF\u65E7\u503C\u3002");
    if (!uom || item && item.uomId !== uom.id) errors.push("\u5BA2\u6237\u6570\u91CF\u5355\u4F4D\u4E0E\u539F\u7269\u6599\u91CF\u7EB2\u4E0D\u76F8\u5BB9\uFF1B\u6CA1\u6709\u6362\u7B97\u4F9D\u636E\u4E0D\u6298\u7B97\u3002");
    if (uom) {
      const parts = l.quantity.value.split("."), micros = BigInt(parts[0]) * 1000000n + BigInt((parts[1] || "").padEnd(6, "0"));
      if (micros % 10n ** BigInt(6 - uom.quantityPrecision) !== 0n) errors.push("\u6570\u91CF\u4E0D\u7B26\u672C\u5730\u539F\u5355\u4F4D\u7684\u660E\u786E\u7CBE\u5EA6\uFF1B\u4E0D\u662F\u6240\u6709\u5355\u4F4D\u90FD\u53EA\u51C6\u6574\u6570\u3002");
    }
    if (l.pricingMode === "unit") {
      if (!eq2(l.pricePolicyRevision, ref(p.pricePolicy))) errors.push("\u5355\u4F4D\u8BA1\u4EF7\u653F\u7B56\u987B\u7528\u539F\u5B57\u7B26\u4E32CAS\u5F15\u7528\u3002");
      const priceUom = Object.values(p.uoms).find((x) => x.id === l.priceUomId), basisUom = { piece: p.uoms.piece.id, weight: p.uoms.kg.id, length: p.uoms.length.id };
      if (!priceUom || basisUom[l.priceBasis] && basisUom[l.priceBasis] !== priceUom.id) errors.push("\u8BA1\u4EF7\u5355\u4F4D/\u57FA\u51C6\u987B\u6709\u51C6\u786E\u672C\u5730\u91CF\u7EB2\u4F9D\u636E\uFF0C\u4E0D\u5F3A\u5957\u6570\u91CF\u5355\u4F4D\u6216\u731C\u6362\u7B97\u3002");
    } else if (l.amountPolicyRevisionId !== p.amountPolicy.id) errors.push("\u56FA\u5B9A\u603B\u989D\u653F\u7B56\u672A\u53D6\u5F97\u3002");
  }
  return errors;
}
function saveIssue(s, o) {
  if (!o) return "\u539F\u62E5\u6709\u8005\u5DF2\u7ED3\u675F\uFF0C\u5F52\u6863\u4E0D\u80FD\u6062\u590D\u3002";
  if (!fresh(s, o)) return "\u6B64\u51C6\u5907\u5E27\u5DF2\u7531\u540E\u7EE7\u66FF\u4EE3\u3002";
  if (!readable(o) || !o.author) return "\u5F53\u524D\u8BFB\u53D6\u6216\u8BA2\u5355\u7F16\u5236\u6743\u9650\u4E0D\u8DB3\u3002";
  if (o.pending) return "\u539F\u4FDD\u5B58\u6295\u9012\u672A\u77E5\uFF0C\u53EA\u80FD\u6CBF\u539F\u952E\u8BFB\u53D6\uFF0C\u4E0D\u6362\u952E\u91CD\u505A\u3002";
  if (!prepared(o) || !o.confirmed) return "\u6309\u5F53\u524D\u6B63\u6587\u3001\u539F\u4EF6\u4E0E\u6743\u9650\u91CD\u65B0\u67E5\u9605\u5E76\u786E\u8BA4\u3002";
  const b = parsed(o);
  if (b.error) return b.error;
  const errors = orderDraftBodyErrors(b.body, s);
  if (errors.length) return errors[0];
  if (o.head && (!eq2(b.body.customer, o.head.body.customer) || !eq2(b.body.legalEntity, o.head.body.legalEntity) || !eq2(b.body.site, o.head.body.site))) return "\u4FEE\u8BA2\u4E0D\u80FD\u66FF\u6362\u539F\u5BA2\u6237\u6216\u6CD5\u5F8B\u4E3B\u4F53\u3002";
  if (o.head && BigInt(o.head.version) >= MAX) return "\u8349\u7A3F\u7248\u672C\u5DF2\u5230BIGINT\u4E0A\u754C\u3002";
  return "";
}
function markOrderSourcesRead(s) {
  const o = own(s);
  if (!o) return { error: "\u539F\u62E5\u6709\u8005\u5DF2\u7ED3\u675F\u3002" };
  const c = contexts.get(o.context);
  if (!fresh(s, o) || !readable(o) || c.state !== "current" || o.pending || o.inflight) return state(o, "\u5148\u6838\u4ECA\u5929\u5B8C\u6574\u539F\u4EF6\u3001\u5F53\u524D\u5E27\u4E0E\u539F\u529E\u7406\u7ED3\u679C\u3002");
  o.prep++;
  o.read = { rev: o.rev, authority: o.authority, source: observation(c) };
  o.confirmed = false;
  return state(o);
}
function confirmOrderDraft(s, value) {
  const o = own(s);
  if (!o) return { error: "\u539F\u62E5\u6709\u8005\u5DF2\u7ED3\u675F\u3002" };
  if (!fresh(s, o)) return state(o, "\u786E\u8BA4\u5E27\u5DF2\u8FC7\u671F\u3002");
  if (value === false) {
    o.prep++;
    o.confirmed = false;
    return state(o);
  }
  if (value !== true || !prepared(o) || !o.author || o.inflight || o.pending) return state(o, "\u5148\u6309\u4ECA\u5929\u5B8C\u6574\u6765\u6E90\u67E5\u9605\uFF0C\u518D\u7531\u672C\u4E8B\u9879\u4F5C\u8005\u786E\u8BA4\u3002");
  o.prep++;
  o.confirmed = true;
  return state(o);
}
async function submitOrderDraft(s) {
  const o = own(s), error2 = saveIssue(s, o);
  if (error2) return o ? state(o, error2) : { error: error2 };
  if (o.inflight) return state(o, "\u4FDD\u5B58\u6B63\u5728\u529E\u7406\u3002");
  const c = contexts.get(o.context), body = freeze(clone(parsed(o).body)), mode = o.head ? "revise" : "create", idn = orderDraftContractCatalog_default.identities[mode], before = canonicalOrder({ frame: frame(o), source: observation(c), input: o.input, read: o.read, confirmed: o.confirmed }), priorHead = o.head;
  const unchanged = () => before === canonicalOrder({ frame: frame(o), source: observation(c), input: o.input, read: o.read, confirmed: o.confirmed });
  o.inflight = true;
  try {
    const contentDigest = await hashOrder(body);
    if (!unchanged() || saveIssue(s, o)) return state(o, "\u6458\u8981\u7B49\u5F85\u671F\u95F4\u539F\u8F93\u5165/\u6765\u6E90/\u6743\u9650/\u786E\u8BA4\u5DF2\u53D8\uFF0C\u6CA1\u6709\u4FDD\u5B58\u3002");
    const key = "ORDER-LOCAL-" + o.localId + "-" + (o.records.size + 1), business = { businessDate: o.input.businessDate, reason: o.input.reason, payload: { ...clone(body), ...mode === "revise" ? { draft: href(priorHead), contentDigest } : {} } };
    const nativeRequest = { schemaVersion: "u22-chain436-native.design.1.native464", idempotencyKey: key, ...business };
    const nativeErrors = orderSchemaErrors(idn.roles.nativeRequest.schema, nativeRequest);
    if (nativeErrors.length) return state(o, nativeErrors[0]);
    const pureBusiness = { schemaVersion: "chain436-business.1", tenantId: c.source.tenantId, actorId: c.source.actorId, entryCode: idn.command, wireVersion: "u22-sales-engineering-plan.design.1", business, captureDependentProofsAllowed: false };
    const currentLogical = { schemaVersion: "mes.logical-business.design.509.1", actionVariantKey: idn.av, commandCode: idn.command, business: pureBusiness };
    const requestDigest = await hashOrder({ logical: currentLogical, idempotencyKey: key });
    if (!unchanged() || saveIssue(s, o)) return state(o, "\u56DE\u6267\u6458\u8981\u7B49\u5F85\u671F\u95F4\u5F53\u524D\u51C6\u5907\u5DF2\u53D8\uFF0C\u6CA1\u6709\u4FDD\u5B58\u3002");
    const id = priorHead?.id || uid(), version = priorHead ? String(BigInt(priorHead.version) + 1n) : "1", head = freeze({ id, version, localContentDigest: contentDigest, body });
    const nativeResponse = { status: "completed", receipt: { receiptId: uid(), commandCode: idn.command, idempotencyKey: key, resultKind: "draft", completedAt: (/* @__PURE__ */ new Date()).toISOString(), replayed: false, affectedObjects: [{ objectType: "domain_draft", objectId: id, version }] }, result: { draftId: id, draftVersion: version, state: "draft" } };
    const errors = orderSchemaErrors(idn.roles.nativeResponse.schema, nativeResponse);
    if (errors.length) return state(o, errors[0]);
    const record = freeze({ key, identity: { unit: idn.unit, av: idn.av, command: idn.command }, nativeRequest, nativeResponse, pureBusiness, currentLogical, head, priorHead, sourceOriginals: clone(o.sources), localCodec: { code: ORDER_LOCAL_CODEC, requestDigest, formalConformance: false, meaning: "\u65B0\u5B8C\u6574\u4E1A\u52A1\u5185\u5BB9\u89E3\u91CA\u6458\u8981\uFF1Brevise\u91C7\u7528\u672C\u6B21\u66FF\u4EE3\u5168\u6587\u6458\u8981\uFF0C\u4E0D\u5192\u6B63\u5F0F\u6CE8\u518Ccodec/\u4E94\u89D2\u8272\u7B7E\u53D1" }, qualification: { materialized: false, confirmedOrder: false, commercialTermsPublished: false, commitmentCreated: false, formal137: false } });
    o.head = head;
    o.records.set(key, record);
    for (const l of body.lines) if (!o.lineOrigins.has(l.clientLineKey)) o.lineOrigins.set(l.clientLineKey, l.item.id);
    invalidate(o);
    if (o.input.delivery === "unknown") o.pending = freeze({ key, identity: clone(record.identity), requestDigest });
    else {
      o.observed = head;
      o.received.add(key);
    }
    return state(o, "", o.pending ? "\u672C\u5730\u8349\u7A3F\u5DF2\u4FDD\u5B58\u4E00\u6B21\uFF0C\u6295\u9012\u672A\u77E5\uFF1B\u4FDD\u539F\u8EAB\u4EFD\u4E0E\u539F\u952E\u6838\u7ED3\u679C\u3002" : "\u6536\u5230\u8BA2\u5355\u8349\u7A3F\u7B2C" + version + "\u7248\uFF1B\u4E0B\u4E00\u6B65\u5206\u522B\u6838\u5B8C\u6574\u6765\u6E90\u3001\u8BA2\u5355\u7269\u5316\u3001\u786E\u8BA4\u4E0E\u627F\u8BFA\uFF0C\u5C1A\u65E0\u6B63\u5F0F\u8BA2\u5355\u3002");
  } finally {
    o.inflight = false;
  }
}
function readOrderOriginal(s, locator) {
  const o = own(s);
  if (!readable(o)) return o ? state(o, "\u4ECA\u5929\u4E0D\u53EF\u8BFB\u539F\u7ED3\u679C\uFF0C\u4FDD\u539F\u5B9A\u4F4D\u3002") : { error: "\u539F\u62E5\u6709\u8005\u5DF2\u7ED3\u675F\u3002" };
  if (!fresh(s, o) || !o.pending || !locator || !eq2(locator, o.pending)) return state(o, "\u53EA\u80FD\u4F7F\u7528\u672C\u4E8B\u9879\u5F53\u524D\u5F85\u6838\u539F\u8EAB\u4EFD\u4E0E\u539F\u952E\u3002");
  const r = o.records.get(o.pending.key);
  if (!r || r.localCodec.requestDigest !== o.pending.requestDigest) return state(o, "\u539F\u56DE\u6267\u5C1A\u672A\u53D6\u5F97\uFF0C\u7EE7\u7EED\u4FDD\u672A\u77E5\u3002");
  o.received.add(o.pending.key);
  o.pending = null;
  o.observed = o.head;
  invalidate(o);
  return state(o, "", "\u5DF2\u8BFB\u539F\u7ED3\u679C\uFF0C\u6CA1\u6709\u91CD\u65B0\u4FDD\u5B58\u6216\u63A8\u8FDB\u7248\u672C\u3002");
}
function readOrderFixed(s, key) {
  const o = own(s);
  return readable(o) && o.received.has(key) ? freeze(clone(o.records.get(key))) : null;
}
function inspectOrderDraft(s) {
  const o = own(s);
  if (!o) return freeze({ state: "owner_ended", input: null, records: [], reason: "\u5F52\u6863/clone\u4E0D\u80FD\u6062\u590D\u539F\u4F5C\u8005\u3002" });
  if (!readable(o)) return freeze({ state: "denied", input: null, records: [], authority: { reader: o.reader, author: o.author }, reason: "\u4ECA\u5929\u6765\u6E90\u6216\u4E8B\u9879\u8BFB\u53D6\u6743\u4E0D\u8DB3\uFF0C\u5B8C\u6574\u539F\u6587\u4E0E\u56DE\u6267\u906E\u853D\u3002" });
  const c = contexts.get(o.context), p = parsed(o);
  return freeze(clone({ state: o.pending ? "pending_original" : "readable", caseId: o.caseId, inputRevision: o.rev, preparationRevision: o.prep, authorityRevision: o.authority, input: o.input, source: o.sources, sourceObservation: observation(c), authority: { reader: o.reader, author: o.author }, head: o.pending ? null : o.observed, records: [...o.received].map((k) => o.records.get(k)), pending: o.pending, read: !!prepared(o), confirmed: !!prepared(o) && o.confirmed, bodyErrors: p.error ? [p.error] : orderDraftBodyErrors(p.body, s), saveIssue: saveIssue(s, o), qualification: { materialized: false, confirmedOrder: false, commercialTermsPublished: false, commitmentCreated: false, formal137: false } }));
}

// docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/Q2/LOCAL订单闭环/根两红修后复测/原字节/docs/产品视觉交互设计/交互原型/src/domains/salesOrders/localOrderLifecycle.js
var localOrderLifecycle_exports = {};
__export(localOrderLifecycle_exports, {
  buildLocalOrderRequest: () => buildLocalOrderRequest,
  createLocalOrderLifecycle: () => createLocalOrderLifecycle,
  executeLocalOrderRequest: () => executeLocalOrderRequest,
  inspectLocalOrderLifecycle: () => inspectLocalOrderLifecycle,
  prepareLocalOrderCommitmentContext: () => prepareLocalOrderCommitmentContext,
  prepareLocalOrderLifecycle: () => prepareLocalOrderLifecycle,
  readLocalOrderResult: () => readLocalOrderResult,
  recordLocalOrderReview: () => recordLocalOrderReview,
  setLocalOrderActor: () => setLocalOrderActor,
  setLocalOrderReader: () => setLocalOrderReader,
  setLocalOrderRoleAvailability: () => setLocalOrderRoleAvailability,
  updateLocalOrderCommitmentPlan: () => updateLocalOrderCommitmentPlan,
  updateLocalOrderConfirmationTime: () => updateLocalOrderConfirmationTime
});

// docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/Q2/LOCAL订单闭环/根两红修后复测/原字节/docs/产品视觉交互设计/交互原型/src/domains/salesOrders/orderMaterializationCatalog.json
var orderMaterializationCatalog_default = {
  scope: "materialization/confirmation exact contracts and selected161 physical columns for local comparison only, not physical/source qualification",
  readingCatalog: {
    path: "docs/\u4EA7\u54C1\u89C6\u89C9\u4EA4\u4E92\u8BBE\u8BA1/\u6267\u884C/\u4EFB\u52A1\u961F\u5217/Q2/P07.03/\u8BA2\u5355\u7269\u5316\u5B8C\u6574\u6765\u6E90\u63A5\u7EED/orderMaterializationReadingCatalog.json",
    sha256: "24c235b022bde4de323f894ad6cfe2adce63f34950c14a3df149be518ede6332"
  },
  model: {
    path: "docs/dbmodule/\u65B0MES\u6570\u636E\u5E93\u6A21\u578B\u65B9\u6848/\u6A21\u578B\u6574\u5408\u5DE5\u4F5C\u7A3F/\u5BF9\u8C61\u76EE\u5F55\u5546\u54C1161\u8054\u5408\u7CBE\u7B80\u5019\u9009516/model-proposal.json",
    sha256: "46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63"
  },
  identities: {
    materialize: {
      identity: {
        unitKey: "UNIT515-ea4bc7e25b3b8781efd53d77",
        actionVariantKey: "AV458-1898595828c43c39a495",
        commandCode: "order.materializeDraft",
        pageId: "SAL-03",
        originalMode: "interactive_main",
        futureMode: "interactive_main",
        newSubmissionAllowed: true,
        designCandidateSelected: true,
        inheritFrom: {
          source: "base515",
          pointer: "/entries/16"
        },
        runtimePermissionIssued: false
      },
      selectionChain: [
        {
          path: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U25\u6574\u8F6E\u5BA1\u67E5/domainReview516/\u4E3B\u4EE3\u7406\u96C6\u4E2D\u5408\u5E76/213\u51C6\u786E\u91C7\u7528\u53CA\u5168613\u8EAB\u4EFD\u5019\u9009516.json",
          pointer: "/entries/16",
          sha256: "85db1bcf7e3a1d33207c9c41d11dcfa29b3abba400b15846c0a8dca7fa4dd0ee"
        },
        {
          path: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U25\u6574\u8F6E\u5BA1\u67E5/domainReview515/\u4E3B\u4EE3\u7406\u8D22\u52A1\u51C6\u786E\u9009\u62E9/213\u539F\u5355\u5143\u51C6\u786E\u8BBE\u8BA1\u91C7\u7528\u4E0E\u5269\u4F59213\u76EE\u5F55515.json",
          pointer: "/entries/16",
          sha256: "169d44c889664307eca6c2c73167208194efaa5420017f9952d8e06d9c2078ca"
        },
        {
          path: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U25\u6574\u8F6E\u5BA1\u67E5/domainReview515/\u4E3B\u4EE3\u7406\u8D22\u52A1\u51C6\u786E\u9009\u62E9/213\u539F\u5355\u5143\u51C6\u786E\u8BBE\u8BA1\u91C7\u7528\u4E0E\u5269\u4F59213\u76EE\u5F55515.json",
          pointer: "/overrides/70",
          sha256: "169d44c889664307eca6c2c73167208194efaa5420017f9952d8e06d9c2078ca"
        },
        {
          path: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U25\u6574\u8F6E\u5BA1\u67E5/domainReview515/P1-\u9700\u6C42\u8BA2\u5355\u5DE5\u7A0B75/75\u51C6\u786E\u5165\u53E3\u4E1A\u52A1\u6765\u6E90\u5199\u8005\u5C97\u4F4D\u7CBE\u7B80\u76EE\u5F55515.json",
          sha256: "87e368d6cab32c77d884933d1bbdc28bd0e073a3ccc856896c2dd54ee7d004d0",
          pointer: "/entries/16"
        },
        {
          path: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U25\u6574\u8F6E\u5BA1\u67E5/eventAdopt502/618\u5165\u53E3\u4EC548\u4E8B\u4EF6\u89D2\u8272\u4FEE\u6B63\u8BBE\u8BA1\u9009\u62E9502.json",
          sha256: "9f550d162fbe10c196d944da2089c4aab89c780386ea554939d3026e9a7786b1",
          pointer: "/entries/16"
        },
        {
          path: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U25\u6574\u8F6E\u5BA1\u67E5/finalReview517/\u4E3B\u4EE3\u7406\u96C6\u4E2D\u91C7\u7528/56\u5DE5\u4F5C\u533A613\u539F\u5355\u514322\u8F93\u51FA39\u77E5\u8BC6\u5E93\u73B0\u884C\u8054\u5408\u9009\u62E9517.json",
          pointer: "/pages/2/actualActions/2",
          sha256: "43eb7f622d64f1ddebfeaf2c93a9b14a006fa17348ce82c88eda1f6ae598282c"
        }
      ],
      roles: {
        nativeRequest: {
          path: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U25\u6574\u8F6E\u5BA1\u67E5/native489/contracts/future139.entry.bundle.schema.json",
          pointer: "/$defs/8e338d4a82047ca645fd4eb3/$defs/n7e34ea521f3d62f16d2ff28c",
          sha256: "aa431decc89abee23b765bf43c376747dc5678e321169757c3a8aec96532179c",
          schema: {
            type: "object",
            additionalProperties: false,
            properties: {
              schemaVersion: {
                const: "u22-chain436-native.design.1.native464"
              },
              idempotencyKey: {
                type: "string",
                minLength: 1,
                maxLength: 128
              },
              businessDate: {
                type: "string",
                format: "date",
                description: "\u4E3B\u4F53\u7ECF\u8425\u65E5\u5386\u4E1A\u52A1\u65E5\uFF1B\u4E0D\u4F1A\u51B3\u5B9Acreated_at\u5206\u533A"
              },
              reason: {
                type: "string",
                minLength: 1,
                maxLength: 2e3,
                description: "\u539F\u56E0\uFF1B\u5BA1\u6279\u548C\u5BA1\u8BA1\u7528\u9014"
              },
              approvalRef: {
                type: "string",
                format: "uuid",
                description: "\u670D\u52A1\u7AEF\u6838\u9A8C\u7684\u6279\u51C6\u8EAB\u4EFD"
              },
              dependencySnapshotId: {
                type: "string",
                format: "uuid",
                description: "\u8DE8\u5BF9\u8C61\u8BFB\u53D6\u5FEB\u7167\u8EAB\u4EFD"
              },
              payload: {
                type: "object",
                additionalProperties: false,
                properties: {
                  draft: {
                    type: "object",
                    additionalProperties: false,
                    properties: {
                      id: {
                        type: "string",
                        format: "uuid",
                        description: "\u4E1A\u52A1\u5BF9\u8C61ID"
                      },
                      expectedVersion: {
                        type: "string",
                        minLength: 1,
                        maxLength: 19,
                        pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                        description: "\u8BFB\u53D6\u65F6\u5BF9\u8C61\u7248\u672C\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                      }
                    },
                    required: [
                      "id",
                      "expectedVersion"
                    ]
                  },
                  contentDigest: {
                    type: "string",
                    pattern: "^[0-9a-f]{64}$",
                    description: "\u5B8C\u6574\u8349\u7A3F\u6B63\u6587/\u884C/\u6765\u6E90\u6458\u8981"
                  },
                  dependencySnapshotId: {
                    type: "string",
                    format: "uuid",
                    description: "\u76EE\u6807\u5F15\u7528\u7248\u672C\u548C\u5F71\u54CD\u51BB\u7ED3\u70B9"
                  },
                  validationReportId: {
                    type: "string",
                    format: "uuid",
                    description: "\u5F53\u524D\u9886\u57DF\u5B8C\u6574\u6821\u9A8C\u62A5\u544A"
                  }
                },
                required: [
                  "draft",
                  "contentDigest",
                  "dependencySnapshotId",
                  "validationReportId"
                ]
              }
            },
            required: [
              "schemaVersion",
              "idempotencyKey",
              "businessDate",
              "reason",
              "payload"
            ],
            title: "\u5EFA\u7ACB\u5F85\u786E\u8BA4\u6B63\u5F0F\u8BA2\u5355\u8EAB\u4EFD\u8BF7\u6C42"
          },
          referenceTrace: [
            {
              path: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U25\u6574\u8F6E\u5BA1\u67E5/native489/contracts/future139.entry.bundle.schema.json",
              pointer: "/$defs/a7a4c71b8887c3ed53c4c4d3/properties/nativeInput",
              ref: "urn:mrpmes:native489:fork:8e338d4a82047ca645fd4eb3#/$defs/n94c3fc3af0142e039dfe6c35",
              targetPath: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U25\u6574\u8F6E\u5BA1\u67E5/native489/contracts/future139.entry.bundle.schema.json",
              targetPointer: "/$defs/8e338d4a82047ca645fd4eb3/$defs/n94c3fc3af0142e039dfe6c35"
            },
            {
              path: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U25\u6574\u8F6E\u5BA1\u67E5/native489/contracts/future139.entry.bundle.schema.json",
              pointer: "/$defs/8e338d4a82047ca645fd4eb3/$defs/n94c3fc3af0142e039dfe6c35/properties/nativeRequest",
              ref: "urn:mrpmes:native489:fork:8e338d4a82047ca645fd4eb3#/$defs/n7e34ea521f3d62f16d2ff28c",
              targetPath: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U25\u6574\u8F6E\u5BA1\u67E5/native489/contracts/future139.entry.bundle.schema.json",
              targetPointer: "/$defs/8e338d4a82047ca645fd4eb3/$defs/n7e34ea521f3d62f16d2ff28c"
            }
          ]
        },
        nativeResponse: {
          path: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U25\u6574\u8F6E\u5BA1\u67E5/boundary509/contracts/five-role.bundle.schema.json",
          pointer: "/$defs/output-5d1eca6be5a506acfce2a405/$defs/n8a59710adc9374b7368b765a",
          sha256: "4003579f9173a7be95d18bbadc2f1975ffd67e03d8084a21858189410ec433d7",
          schema: {
            type: "object",
            additionalProperties: false,
            properties: {
              status: {
                const: "completed"
              },
              receipt: {
                type: "object",
                additionalProperties: false,
                properties: {
                  receiptId: {
                    type: "string",
                    format: "uuid",
                    description: "\u5168\u65F6\u95F4\u7A33\u5B9A\u547D\u4EE4\u56DE\u6267ID"
                  },
                  commandCode: {
                    const: "order.materializeDraft"
                  },
                  idempotencyKey: {
                    type: "string",
                    minLength: 1,
                    maxLength: 2e3,
                    description: "\u539F\u59CB\u547D\u4EE4\u952E"
                  },
                  resultKind: {
                    const: "draft"
                  },
                  completedAt: {
                    type: "string",
                    format: "date-time",
                    pattern: "(?:Z|[+-][0-9]{2}:[0-9]{2})$",
                    description: "\u670D\u52A1\u7AEF\u5B8C\u6210\u65F6\u95F4"
                  },
                  replayed: {
                    type: "boolean"
                  },
                  affectedObjects: {
                    type: "array",
                    minItems: 1,
                    maxItems: 500,
                    items: {
                      type: "object",
                      additionalProperties: false,
                      properties: {
                        objectType: {
                          type: "string",
                          minLength: 1,
                          maxLength: 2e3,
                          description: "\u6CE8\u518C\u5BF9\u8C61\u7C7B\u578B"
                        },
                        objectId: {
                          type: "string",
                          format: "uuid",
                          description: "\u5BF9\u8C61ID"
                        },
                        version: {
                          type: "string",
                          minLength: 1,
                          maxLength: 19,
                          pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                          description: "\u63D0\u4EA4\u540E\u7684\u7248\u672C\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                        }
                      },
                      required: [
                        "objectType",
                        "objectId",
                        "version"
                      ]
                    },
                    description: "\u53EA\u8FD4\u56DE\u6709\u6743\u8BFB\u53D6\u7684\u5BF9\u8C61\u6458\u8981"
                  }
                },
                required: [
                  "receiptId",
                  "commandCode",
                  "idempotencyKey",
                  "resultKind",
                  "completedAt",
                  "replayed",
                  "affectedObjects"
                ]
              },
              result: {
                type: "object",
                additionalProperties: false,
                properties: {
                  orderId: {
                    type: "string",
                    format: "uuid",
                    description: "\u672C\u57DF\u6B63\u5F0F\u8EAB\u4EFD"
                  },
                  state: {
                    const: "draft"
                  },
                  sourceDraftId: {
                    type: "string",
                    format: "uuid",
                    description: "\u539F\u8349\u7A3F"
                  },
                  lineMappings: {
                    type: "array",
                    maxItems: 500,
                    items: {
                      type: "object",
                      additionalProperties: false,
                      properties: {
                        clientLineKey: {
                          type: "string",
                          minLength: 1,
                          maxLength: 2e3,
                          description: "\u539F\u8349\u7A3F\u884C"
                        },
                        formalLineId: {
                          type: "string",
                          format: "uuid",
                          description: "\u771F\u5B9E\u6B63\u5F0F\u884C"
                        },
                        version: {
                          type: "string",
                          minLength: 1,
                          maxLength: 19,
                          pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                          description: "\u6B63\u5F0F\u884C\u7248\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                        }
                      },
                      required: [
                        "clientLineKey",
                        "formalLineId",
                        "version"
                      ]
                    }
                  },
                  hasMore: {
                    type: "boolean"
                  },
                  nextCursor: {
                    type: "string",
                    minLength: 1,
                    maxLength: 2e3,
                    description: "\u5B8C\u6574\u6620\u5C04\u51BB\u7ED3\u6E38\u6807"
                  },
                  commercialTermsMappings: {
                    type: "array",
                    minItems: 1,
                    maxItems: 500,
                    items: {
                      type: "object",
                      additionalProperties: false,
                      properties: {
                        orderLineId: {
                          type: "string",
                          format: "uuid"
                        },
                        termsRevisionId: {
                          type: "string",
                          format: "uuid"
                        },
                        termsNo: {
                          type: "integer",
                          minimum: 1
                        }
                      },
                      required: [
                        "orderLineId",
                        "termsRevisionId",
                        "termsNo"
                      ]
                    }
                  }
                },
                required: [
                  "orderId",
                  "state",
                  "sourceDraftId",
                  "lineMappings",
                  "hasMore",
                  "commercialTermsMappings"
                ],
                allOf: [
                  {
                    if: {
                      properties: {
                        hasMore: {
                          const: true
                        }
                      },
                      required: [
                        "hasMore"
                      ]
                    },
                    then: {
                      required: [
                        "nextCursor"
                      ]
                    }
                  }
                ]
              }
            },
            required: [
              "status",
              "receipt",
              "result"
            ],
            title: "\u5EFA\u7ACB\u5F85\u786E\u8BA4\u6B63\u5F0F\u8BA2\u5355\u8EAB\u4EFD\u54CD\u5E94"
          },
          referenceTrace: [
            {
              path: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U25\u6574\u8F6E\u5BA1\u67E5/envelope428/contracts/592-five-role-and-domain-result.bundle.schema.json",
              pointer: "/$defs/domain-response-AV458-1898595828c43c39a495/properties/nativeResult/properties/nativeResponse",
              ref: "urn:mrpmes:boundary509:output-5d1eca6be5a506acfce2a405#/$defs/n8a59710adc9374b7368b765a",
              targetPath: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U25\u6574\u8F6E\u5BA1\u67E5/boundary509/contracts/five-role.bundle.schema.json",
              targetPointer: "/$defs/output-5d1eca6be5a506acfce2a405/$defs/n8a59710adc9374b7368b765a"
            }
          ]
        },
        nativeBusinessResult: {
          path: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U25\u6574\u8F6E\u5BA1\u67E5/boundary509/contracts/five-role.bundle.schema.json",
          pointer: "/$defs/output-5d1eca6be5a506acfce2a405/$defs/n8a59710adc9374b7368b765a/properties/result",
          sha256: "4003579f9173a7be95d18bbadc2f1975ffd67e03d8084a21858189410ec433d7",
          schema: {
            type: "object",
            additionalProperties: false,
            properties: {
              orderId: {
                type: "string",
                format: "uuid",
                description: "\u672C\u57DF\u6B63\u5F0F\u8EAB\u4EFD"
              },
              state: {
                const: "draft"
              },
              sourceDraftId: {
                type: "string",
                format: "uuid",
                description: "\u539F\u8349\u7A3F"
              },
              lineMappings: {
                type: "array",
                maxItems: 500,
                items: {
                  type: "object",
                  additionalProperties: false,
                  properties: {
                    clientLineKey: {
                      type: "string",
                      minLength: 1,
                      maxLength: 2e3,
                      description: "\u539F\u8349\u7A3F\u884C"
                    },
                    formalLineId: {
                      type: "string",
                      format: "uuid",
                      description: "\u771F\u5B9E\u6B63\u5F0F\u884C"
                    },
                    version: {
                      type: "string",
                      minLength: 1,
                      maxLength: 19,
                      pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                      description: "\u6B63\u5F0F\u884C\u7248\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                    }
                  },
                  required: [
                    "clientLineKey",
                    "formalLineId",
                    "version"
                  ]
                }
              },
              hasMore: {
                type: "boolean"
              },
              nextCursor: {
                type: "string",
                minLength: 1,
                maxLength: 2e3,
                description: "\u5B8C\u6574\u6620\u5C04\u51BB\u7ED3\u6E38\u6807"
              },
              commercialTermsMappings: {
                type: "array",
                minItems: 1,
                maxItems: 500,
                items: {
                  type: "object",
                  additionalProperties: false,
                  properties: {
                    orderLineId: {
                      type: "string",
                      format: "uuid"
                    },
                    termsRevisionId: {
                      type: "string",
                      format: "uuid"
                    },
                    termsNo: {
                      type: "integer",
                      minimum: 1
                    }
                  },
                  required: [
                    "orderLineId",
                    "termsRevisionId",
                    "termsNo"
                  ]
                }
              }
            },
            required: [
              "orderId",
              "state",
              "sourceDraftId",
              "lineMappings",
              "hasMore",
              "commercialTermsMappings"
            ],
            allOf: [
              {
                if: {
                  properties: {
                    hasMore: {
                      const: true
                    }
                  },
                  required: [
                    "hasMore"
                  ]
                },
                then: {
                  required: [
                    "nextCursor"
                  ]
                }
              }
            ]
          },
          referenceTrace: []
        }
      }
    },
    confirm: {
      identity: {
        unitKey: "UNIT515-f9fc04736d6ac43e334e1a91",
        actionVariantKey: "AV458-72788ab2d10242883e82",
        commandCode: "order.confirm",
        pageId: "SAL-03",
        originalMode: "interactive_main",
        futureMode: "interactive_main",
        newSubmissionAllowed: true,
        designCandidateSelected: true,
        inheritFrom: {
          source: "base515",
          pointer: "/entries/17"
        },
        runtimePermissionIssued: false
      },
      selectionChain: [
        {
          path: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U25\u6574\u8F6E\u5BA1\u67E5/domainReview516/\u4E3B\u4EE3\u7406\u96C6\u4E2D\u5408\u5E76/213\u51C6\u786E\u91C7\u7528\u53CA\u5168613\u8EAB\u4EFD\u5019\u9009516.json",
          pointer: "/entries/17",
          sha256: "85db1bcf7e3a1d33207c9c41d11dcfa29b3abba400b15846c0a8dca7fa4dd0ee"
        },
        {
          path: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U25\u6574\u8F6E\u5BA1\u67E5/domainReview515/\u4E3B\u4EE3\u7406\u8D22\u52A1\u51C6\u786E\u9009\u62E9/213\u539F\u5355\u5143\u51C6\u786E\u8BBE\u8BA1\u91C7\u7528\u4E0E\u5269\u4F59213\u76EE\u5F55515.json",
          pointer: "/entries/17",
          sha256: "169d44c889664307eca6c2c73167208194efaa5420017f9952d8e06d9c2078ca"
        },
        {
          path: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U25\u6574\u8F6E\u5BA1\u67E5/domainReview515/\u4E3B\u4EE3\u7406\u8D22\u52A1\u51C6\u786E\u9009\u62E9/213\u539F\u5355\u5143\u51C6\u786E\u8BBE\u8BA1\u91C7\u7528\u4E0E\u5269\u4F59213\u76EE\u5F55515.json",
          pointer: "/overrides/71",
          sha256: "169d44c889664307eca6c2c73167208194efaa5420017f9952d8e06d9c2078ca"
        },
        {
          path: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U25\u6574\u8F6E\u5BA1\u67E5/domainReview515/P1-\u9700\u6C42\u8BA2\u5355\u5DE5\u7A0B75/75\u51C6\u786E\u5165\u53E3\u4E1A\u52A1\u6765\u6E90\u5199\u8005\u5C97\u4F4D\u7CBE\u7B80\u76EE\u5F55515.json",
          sha256: "87e368d6cab32c77d884933d1bbdc28bd0e073a3ccc856896c2dd54ee7d004d0",
          pointer: "/entries/17"
        },
        {
          path: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U25\u6574\u8F6E\u5BA1\u67E5/eventAdopt502/618\u5165\u53E3\u4EC548\u4E8B\u4EF6\u89D2\u8272\u4FEE\u6B63\u8BBE\u8BA1\u9009\u62E9502.json",
          sha256: "9f550d162fbe10c196d944da2089c4aab89c780386ea554939d3026e9a7786b1",
          pointer: "/entries/17"
        },
        {
          path: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U25\u6574\u8F6E\u5BA1\u67E5/finalReview517/\u4E3B\u4EE3\u7406\u96C6\u4E2D\u91C7\u7528/56\u5DE5\u4F5C\u533A613\u539F\u5355\u514322\u8F93\u51FA39\u77E5\u8BC6\u5E93\u73B0\u884C\u8054\u5408\u9009\u62E9517.json",
          pointer: "/pages/2/actualActions/3",
          sha256: "43eb7f622d64f1ddebfeaf2c93a9b14a006fa17348ce82c88eda1f6ae598282c"
        }
      ],
      roles: {
        nativeRequest: {
          path: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U25\u6574\u8F6E\u5BA1\u67E5/native489/contracts/future139.entry.bundle.schema.json",
          pointer: "/$defs/8e338d4a82047ca645fd4eb3/$defs/na308c9fa73fa231a22f202e4",
          sha256: "aa431decc89abee23b765bf43c376747dc5678e321169757c3a8aec96532179c",
          schema: {
            type: "object",
            additionalProperties: false,
            properties: {
              schemaVersion: {
                const: "u22-chain436-native.design.1.native464"
              },
              idempotencyKey: {
                type: "string",
                minLength: 1,
                maxLength: 128
              },
              businessDate: {
                type: "string",
                format: "date",
                description: "\u4E3B\u4F53\u7ECF\u8425\u65E5\u5386\u4E1A\u52A1\u65E5\uFF1B\u4E0D\u4F1A\u51B3\u5B9Acreated_at\u5206\u533A"
              },
              reason: {
                type: "string",
                minLength: 1,
                maxLength: 2e3,
                description: "\u539F\u56E0\uFF1B\u5BA1\u6279\u548C\u5BA1\u8BA1\u7528\u9014"
              },
              approvalRef: {
                type: "string",
                format: "uuid",
                description: "\u670D\u52A1\u7AEF\u6838\u9A8C\u7684\u6279\u51C6\u8EAB\u4EFD"
              },
              dependencySnapshotId: {
                type: "string",
                format: "uuid",
                description: "\u8DE8\u5BF9\u8C61\u8BFB\u53D6\u5FEB\u7167\u8EAB\u4EFD"
              },
              payload: {
                type: "object",
                additionalProperties: false,
                properties: {
                  order: {
                    type: "object",
                    additionalProperties: false,
                    properties: {
                      id: {
                        type: "string",
                        format: "uuid",
                        description: "\u4E1A\u52A1\u5BF9\u8C61ID"
                      },
                      expectedVersion: {
                        type: "string",
                        minLength: 1,
                        maxLength: 19,
                        pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                        description: "\u5B9E\u9645\u6B63BIGINT\u4E1A\u52A1CAS\u7684\u5341\u8FDB\u5236\u5B57\u7B26\u4E32\uFF0C\u4E0DJS number\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                      }
                    },
                    required: [
                      "id",
                      "expectedVersion"
                    ]
                  },
                  lines: {
                    type: "array",
                    minItems: 1,
                    maxItems: 500,
                    items: {
                      type: "object",
                      additionalProperties: false,
                      properties: {
                        id: {
                          type: "string",
                          format: "uuid",
                          description: "\u4E1A\u52A1\u5BF9\u8C61ID"
                        },
                        expectedVersion: {
                          type: "string",
                          minLength: 1,
                          maxLength: 19,
                          pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                          description: "\u5B9E\u9645\u6B63BIGINT\u4E1A\u52A1CAS\u7684\u5341\u8FDB\u5236\u5B57\u7B26\u4E32\uFF0C\u4E0DJS number\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                        },
                        commercialTermsRevisionId: {
                          type: "string",
                          format: "uuid"
                        }
                      },
                      required: [
                        "id",
                        "expectedVersion",
                        "commercialTermsRevisionId"
                      ]
                    },
                    description: "\u9010\u8BA2\u5355\u884C\u7248\u672C"
                  },
                  engineeringApprovalRef: {
                    type: "string",
                    format: "uuid",
                    description: "\u5DE5\u7A0B\u6761\u4EF6\u786E\u8BA4"
                  },
                  creditApprovalRef: {
                    type: "string",
                    format: "uuid",
                    description: "\u4FE1\u7528\u8303\u56F4\u786E\u8BA4"
                  },
                  capacityCommitmentRef: {
                    type: "string",
                    format: "uuid",
                    description: "\u8BA1\u5212\u5BB9\u91CF\u627F\u8BFA"
                  },
                  commitmentPolicyRevisionId: {
                    type: "string",
                    format: "uuid",
                    description: "\u627F\u8BFA\u653F\u7B56"
                  },
                  sourceContext: {
                    type: "object",
                    properties: {
                      id: {
                        type: "string",
                        format: "uuid"
                      },
                      contentSchemaRevisionId: {
                        type: "string",
                        format: "uuid"
                      },
                      contentDigest: {
                        type: "string",
                        pattern: "^[0-9a-f]{64}$"
                      }
                    },
                    required: [
                      "id",
                      "contentSchemaRevisionId",
                      "contentDigest"
                    ],
                    additionalProperties: false
                  },
                  commitmentBatches: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        kind: {
                          const: "new"
                        },
                        clientBatchKey: {
                          type: "string",
                          minLength: 1,
                          maxLength: 128
                        },
                        orderLineId: {
                          type: "string",
                          format: "uuid"
                        },
                        quantity: {
                          type: "object",
                          additionalProperties: false,
                          properties: {
                            value: {
                              type: "string",
                              pattern: "^(?:0|[1-9][0-9]{0,13})(?:\\.[0-9]{1,6})?$",
                              not: {
                                pattern: "^0(?:\\.0+)?$"
                              }
                            },
                            uomId: {
                              type: "string",
                              format: "uuid"
                            }
                          },
                          required: [
                            "value",
                            "uomId"
                          ]
                        },
                        dueOn: {
                          type: "string",
                          format: "date"
                        },
                        evidence: {
                          type: "object",
                          properties: {
                            documentRevisionId: {
                              type: "string",
                              format: "uuid"
                            },
                            contentDigest: {
                              type: "string",
                              pattern: "^[0-9a-f]{64}$"
                            }
                          },
                          required: [
                            "documentRevisionId",
                            "contentDigest"
                          ],
                          additionalProperties: false
                        }
                      },
                      required: [
                        "kind",
                        "clientBatchKey",
                        "orderLineId",
                        "quantity",
                        "dueOn",
                        "evidence"
                      ],
                      additionalProperties: false
                    },
                    minItems: 1,
                    maxItems: 5e3
                  },
                  commitmentPolicyRevision: {
                    type: "object",
                    properties: {
                      id: {
                        type: "string",
                        format: "uuid"
                      },
                      contentSchemaRevisionId: {
                        type: "string",
                        format: "uuid"
                      },
                      contentDigest: {
                        type: "string",
                        pattern: "^[0-9a-f]{64}$"
                      }
                    },
                    required: [
                      "id",
                      "contentSchemaRevisionId",
                      "contentDigest"
                    ],
                    additionalProperties: false
                  },
                  effectiveAt: {
                    type: "string",
                    format: "date-time",
                    pattern: "(?:Z|[+-][0-9]{2}:[0-9]{2})$"
                  }
                },
                required: [
                  "order",
                  "lines",
                  "engineeringApprovalRef",
                  "creditApprovalRef",
                  "capacityCommitmentRef",
                  "commitmentPolicyRevisionId",
                  "sourceContext",
                  "commitmentBatches",
                  "commitmentPolicyRevision",
                  "effectiveAt"
                ]
              }
            },
            required: [
              "schemaVersion",
              "idempotencyKey",
              "businessDate",
              "reason",
              "payload",
              "dependencySnapshotId"
            ],
            title: "\u6B63\u5F0F\u786E\u8BA4\u8BA2\u5355\u8BF7\u6C42"
          },
          referenceTrace: [
            {
              path: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U25\u6574\u8F6E\u5BA1\u67E5/native489/contracts/future139.entry.bundle.schema.json",
              pointer: "/$defs/b8222cb776825b7c568cb529/properties/nativeInput",
              ref: "urn:mrpmes:native489:fork:8e338d4a82047ca645fd4eb3#/$defs/ne7abb4dc16631b35545ffc56",
              targetPath: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U25\u6574\u8F6E\u5BA1\u67E5/native489/contracts/future139.entry.bundle.schema.json",
              targetPointer: "/$defs/8e338d4a82047ca645fd4eb3/$defs/ne7abb4dc16631b35545ffc56"
            },
            {
              path: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U25\u6574\u8F6E\u5BA1\u67E5/native489/contracts/future139.entry.bundle.schema.json",
              pointer: "/$defs/8e338d4a82047ca645fd4eb3/$defs/ne7abb4dc16631b35545ffc56/properties/nativeRequest",
              ref: "urn:mrpmes:native489:fork:8e338d4a82047ca645fd4eb3#/$defs/na308c9fa73fa231a22f202e4",
              targetPath: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U25\u6574\u8F6E\u5BA1\u67E5/native489/contracts/future139.entry.bundle.schema.json",
              targetPointer: "/$defs/8e338d4a82047ca645fd4eb3/$defs/na308c9fa73fa231a22f202e4"
            }
          ]
        },
        nativeResponse: {
          path: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U25\u6574\u8F6E\u5BA1\u67E5/boundary509/contracts/five-role.bundle.schema.json",
          pointer: "/$defs/output-5d1eca6be5a506acfce2a405/$defs/n86caf9417b648e7995a77b31",
          sha256: "4003579f9173a7be95d18bbadc2f1975ffd67e03d8084a21858189410ec433d7",
          schema: {
            type: "object",
            additionalProperties: false,
            properties: {
              status: {
                const: "completed"
              },
              receipt: {
                type: "object",
                additionalProperties: false,
                properties: {
                  receiptId: {
                    type: "string",
                    format: "uuid",
                    description: "\u5168\u65F6\u95F4\u7A33\u5B9A\u547D\u4EE4\u56DE\u6267ID"
                  },
                  commandCode: {
                    const: "order.confirm"
                  },
                  idempotencyKey: {
                    type: "string",
                    minLength: 1,
                    maxLength: 2e3,
                    description: "\u539F\u59CB\u547D\u4EE4\u952E"
                  },
                  resultKind: {
                    const: "posted"
                  },
                  completedAt: {
                    type: "string",
                    format: "date-time",
                    pattern: "(?:Z|[+-][0-9]{2}:[0-9]{2})$",
                    description: "\u670D\u52A1\u7AEF\u5B8C\u6210\u65F6\u95F4"
                  },
                  replayed: {
                    type: "boolean"
                  },
                  affectedObjects: {
                    type: "array",
                    items: {
                      type: "object",
                      additionalProperties: false,
                      properties: {
                        objectType: {
                          type: "string",
                          minLength: 1,
                          maxLength: 128
                        },
                        objectId: {
                          type: "string",
                          format: "uuid"
                        },
                        revisionRef: {
                          type: "object",
                          additionalProperties: false,
                          properties: {
                            kind: {
                              const: "cas"
                            },
                            committedVersion: {
                              type: "string",
                              minLength: 1,
                              maxLength: 19,
                              pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                              description: "\u5B9E\u9645\u6B63BIGINT\u4E1A\u52A1CAS\u7684\u5341\u8FDB\u5236\u5B57\u7B26\u4E32\uFF0C\u4E0DJS number\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                            }
                          },
                          required: [
                            "kind",
                            "committedVersion"
                          ]
                        }
                      },
                      required: [
                        "objectType",
                        "objectId",
                        "revisionRef"
                      ]
                    },
                    minItems: 0,
                    maxItems: 500
                  }
                },
                required: [
                  "receiptId",
                  "commandCode",
                  "idempotencyKey",
                  "resultKind",
                  "completedAt",
                  "replayed",
                  "affectedObjects"
                ]
              },
              result: {
                type: "object",
                additionalProperties: false,
                properties: {
                  orderId: {
                    type: "string",
                    format: "uuid",
                    description: "\u786E\u8BA4\u8BA2\u5355"
                  },
                  confirmedLineIds: {
                    type: "array",
                    minItems: 1,
                    maxItems: 500,
                    items: {
                      type: "string",
                      format: "uuid",
                      description: "\u786E\u8BA4\u884C"
                    },
                    description: "\u786E\u8BA4\u884C"
                  },
                  customerEligibility: {
                    type: "object",
                    additionalProperties: false,
                    properties: {
                      complete: {
                        const: true
                      },
                      eligibility: {
                        const: "eligible"
                      },
                      unitCount: {
                        type: "integer",
                        minimum: 0,
                        maximum: 5e3
                      },
                      archive: {
                        type: "object",
                        additionalProperties: false,
                        properties: {
                          id: {
                            type: "string",
                            format: "uuid"
                          },
                          schemaRevisionId: {
                            type: "string",
                            format: "uuid"
                          },
                          sha256: {
                            type: "string",
                            pattern: "^[0-9a-f]{64}$"
                          }
                        },
                        required: [
                          "id",
                          "schemaRevisionId",
                          "sha256"
                        ]
                      },
                      applicationIds: {
                        type: "array",
                        items: {
                          type: "string",
                          format: "uuid"
                        },
                        minItems: 0,
                        maxItems: 5e3
                      }
                    },
                    required: [
                      "complete",
                      "eligibility",
                      "unitCount",
                      "archive",
                      "applicationIds"
                    ]
                  },
                  orderVersion: {
                    type: "string",
                    minLength: 1,
                    maxLength: 19,
                    pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                    description: "\u5B9E\u9645\u6B63BIGINT\u4E1A\u52A1CAS\u7684\u5341\u8FDB\u5236\u5B57\u7B26\u4E32\uFF0C\u4E0DJS number\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                  },
                  commitmentSeries: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        clientBatchKey: {
                          type: "string",
                          minLength: 1,
                          maxLength: 128
                        },
                        orderLineId: {
                          type: "string",
                          format: "uuid"
                        },
                        seriesId: {
                          type: "string",
                          format: "uuid"
                        },
                        seriesVersion: {
                          type: "string",
                          minLength: 1,
                          maxLength: 19,
                          pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                          description: "\u5B9E\u9645\u6B63BIGINT\u4E1A\u52A1CAS\u7684\u5341\u8FDB\u5236\u5B57\u7B26\u4E32\uFF0C\u4E0DJS number\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                        },
                        commitmentRevisionId: {
                          type: "string",
                          format: "uuid"
                        },
                        quantity: {
                          type: "object",
                          additionalProperties: false,
                          properties: {
                            value: {
                              type: "string",
                              pattern: "^(?:0|[1-9][0-9]{0,13})(?:\\.[0-9]{1,6})?$",
                              not: {
                                pattern: "^0(?:\\.0+)?$"
                              }
                            },
                            uomId: {
                              type: "string",
                              format: "uuid"
                            }
                          },
                          required: [
                            "value",
                            "uomId"
                          ]
                        },
                        dueOn: {
                          type: "string",
                          format: "date"
                        }
                      },
                      required: [
                        "clientBatchKey",
                        "orderLineId",
                        "seriesId",
                        "seriesVersion",
                        "commitmentRevisionId",
                        "quantity",
                        "dueOn"
                      ],
                      additionalProperties: false
                    },
                    minItems: 1,
                    maxItems: 5e3
                  }
                },
                required: [
                  "orderId",
                  "confirmedLineIds",
                  "customerEligibility",
                  "orderVersion",
                  "commitmentSeries"
                ]
              },
              schemaVersion: {
                const: "u22-chain436-native.design.1.native464"
              }
            },
            required: [
              "status",
              "receipt",
              "result",
              "schemaVersion"
            ],
            title: "\u6B63\u5F0F\u786E\u8BA4\u8BA2\u5355\u54CD\u5E94"
          },
          referenceTrace: [
            {
              path: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U25\u6574\u8F6E\u5BA1\u67E5/envelope428/contracts/592-five-role-and-domain-result.bundle.schema.json",
              pointer: "/$defs/domain-response-AV458-72788ab2d10242883e82/properties/nativeResult/properties/nativeResponse",
              ref: "urn:mrpmes:boundary509:output-5d1eca6be5a506acfce2a405#/$defs/n86caf9417b648e7995a77b31",
              targetPath: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U25\u6574\u8F6E\u5BA1\u67E5/boundary509/contracts/five-role.bundle.schema.json",
              targetPointer: "/$defs/output-5d1eca6be5a506acfce2a405/$defs/n86caf9417b648e7995a77b31"
            }
          ]
        },
        nativeBusinessResult: {
          path: "docs/system/\u65B0MES\u7CFB\u7EDF\u8BBE\u8BA1/\u5168\u6CE2\u6B21\u8BBE\u8BA1\u9644\u4EF6/U25\u6574\u8F6E\u5BA1\u67E5/boundary509/contracts/five-role.bundle.schema.json",
          pointer: "/$defs/output-5d1eca6be5a506acfce2a405/$defs/n86caf9417b648e7995a77b31/properties/result",
          sha256: "4003579f9173a7be95d18bbadc2f1975ffd67e03d8084a21858189410ec433d7",
          schema: {
            type: "object",
            additionalProperties: false,
            properties: {
              orderId: {
                type: "string",
                format: "uuid",
                description: "\u786E\u8BA4\u8BA2\u5355"
              },
              confirmedLineIds: {
                type: "array",
                minItems: 1,
                maxItems: 500,
                items: {
                  type: "string",
                  format: "uuid",
                  description: "\u786E\u8BA4\u884C"
                },
                description: "\u786E\u8BA4\u884C"
              },
              customerEligibility: {
                type: "object",
                additionalProperties: false,
                properties: {
                  complete: {
                    const: true
                  },
                  eligibility: {
                    const: "eligible"
                  },
                  unitCount: {
                    type: "integer",
                    minimum: 0,
                    maximum: 5e3
                  },
                  archive: {
                    type: "object",
                    additionalProperties: false,
                    properties: {
                      id: {
                        type: "string",
                        format: "uuid"
                      },
                      schemaRevisionId: {
                        type: "string",
                        format: "uuid"
                      },
                      sha256: {
                        type: "string",
                        pattern: "^[0-9a-f]{64}$"
                      }
                    },
                    required: [
                      "id",
                      "schemaRevisionId",
                      "sha256"
                    ]
                  },
                  applicationIds: {
                    type: "array",
                    items: {
                      type: "string",
                      format: "uuid"
                    },
                    minItems: 0,
                    maxItems: 5e3
                  }
                },
                required: [
                  "complete",
                  "eligibility",
                  "unitCount",
                  "archive",
                  "applicationIds"
                ]
              },
              orderVersion: {
                type: "string",
                minLength: 1,
                maxLength: 19,
                pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                description: "\u5B9E\u9645\u6B63BIGINT\u4E1A\u52A1CAS\u7684\u5341\u8FDB\u5236\u5B57\u7B26\u4E32\uFF0C\u4E0DJS number\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
              },
              commitmentSeries: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    clientBatchKey: {
                      type: "string",
                      minLength: 1,
                      maxLength: 128
                    },
                    orderLineId: {
                      type: "string",
                      format: "uuid"
                    },
                    seriesId: {
                      type: "string",
                      format: "uuid"
                    },
                    seriesVersion: {
                      type: "string",
                      minLength: 1,
                      maxLength: 19,
                      pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                      description: "\u5B9E\u9645\u6B63BIGINT\u4E1A\u52A1CAS\u7684\u5341\u8FDB\u5236\u5B57\u7B26\u4E32\uFF0C\u4E0DJS number\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                    },
                    commitmentRevisionId: {
                      type: "string",
                      format: "uuid"
                    },
                    quantity: {
                      type: "object",
                      additionalProperties: false,
                      properties: {
                        value: {
                          type: "string",
                          pattern: "^(?:0|[1-9][0-9]{0,13})(?:\\.[0-9]{1,6})?$",
                          not: {
                            pattern: "^0(?:\\.0+)?$"
                          }
                        },
                        uomId: {
                          type: "string",
                          format: "uuid"
                        }
                      },
                      required: [
                        "value",
                        "uomId"
                      ]
                    },
                    dueOn: {
                      type: "string",
                      format: "date"
                    }
                  },
                  required: [
                    "clientBatchKey",
                    "orderLineId",
                    "seriesId",
                    "seriesVersion",
                    "commitmentRevisionId",
                    "quantity",
                    "dueOn"
                  ],
                  additionalProperties: false
                },
                minItems: 1,
                maxItems: 5e3
              }
            },
            required: [
              "orderId",
              "confirmedLineIds",
              "customerEligibility",
              "orderVersion",
              "commitmentSeries"
            ]
          },
          referenceTrace: []
        }
      }
    }
  },
  tables: {
    sales_order: {
      pointer: "/tables/24",
      definition: {
        name: "sales_order",
        domain: "\u751F\u4EA7",
        title: "\u5BA2\u6237\u8BA2\u5355",
        grain: "\u4E00\u5F20\u5BA2\u6237\u8BA2\u5355",
        legacy_tables: [
          "khddml"
        ],
        columns: [
          {
            name: "id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u7A33\u5B9A\u6280\u672F\u4E3B\u952E",
            ref: ""
          },
          {
            name: "tenant_id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u6240\u5C5E\u4F01\u4E1A/\u79DF\u6237",
            ref: "tenant"
          },
          {
            name: "created_at",
            type: "timestamptz",
            nullable: false,
            default_sql: "CURRENT_TIMESTAMP",
            description: "\u521B\u5EFA\u65F6\u95F4",
            ref: ""
          },
          {
            name: "updated_at",
            type: "timestamptz",
            nullable: false,
            default_sql: "CURRENT_TIMESTAMP",
            description: "\u6700\u8FD1\u66F4\u65B0\u65F6\u95F4\uFF1B\u4E0D\u53EF\u53D8\u8BB0\u5F55\u4E0D\u66F4\u65B0",
            ref: ""
          },
          {
            name: "row_version",
            type: "bigint",
            nullable: false,
            default_sql: "1",
            description: "\u5E76\u53D1\u7248\u672C\uFF0C\u4FEE\u6539\u65F6\u52A0\u4E00",
            ref: ""
          },
          {
            name: "site_id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u5C65\u7EA6\u5DE5\u5382",
            ref: "site"
          },
          {
            name: "order_no",
            type: "varchar(64)",
            nullable: false,
            default_sql: null,
            description: "\u5185\u90E8\u8BA2\u5355\u53F7",
            ref: ""
          },
          {
            name: "customer_id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u5BA2\u6237",
            ref: "business_partner"
          },
          {
            name: "customer_order_no",
            type: "varchar(200)",
            nullable: true,
            default_sql: null,
            description: "\u5BA2\u6237\u8BA2\u5355\u53F7",
            ref: ""
          },
          {
            name: "ordered_on",
            type: "date",
            nullable: false,
            default_sql: null,
            description: "\u8BA2\u5355\u65E5",
            ref: ""
          },
          {
            name: "due_on",
            type: "date",
            nullable: false,
            default_sql: null,
            description: "\u4EA4\u671F",
            ref: ""
          },
          {
            name: "currency_code",
            type: "varchar(3)",
            nullable: false,
            default_sql: null,
            description: "\u5E01\u79CD\uFF1B\u5E01\u79CD\u7531\u6279\u51C6\u4F01\u4E1A\u653F\u7B56/\u4E1A\u52A1\u8F93\u5165\u7ED9\u51FA\uFF0C\u65E0\u5199\u6B7B\u9ED8\u8BA4",
            ref: ""
          },
          {
            name: "status",
            type: "varchar(64)",
            nullable: false,
            default_sql: "'draft'",
            description: "draft/confirmed/released/closed/cancelled",
            ref: ""
          },
          {
            name: "legal_entity_id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u8BA2\u5355\u6CD5\u5F8B\u4E3B\u4F53\uFF1B\u65E0\u9ED8\u8BA4\u4E3B\u4F53",
            ref: "legal_entity"
          }
        ],
        primary_key: [
          "id"
        ],
        unique: [
          [
            "tenant_id",
            "id"
          ],
          [
            "tenant_id",
            "site_id",
            "order_no"
          ],
          [
            "tenant_id",
            "id",
            "customer_id",
            "legal_entity_id"
          ],
          [
            "tenant_id",
            "id",
            "legal_entity_id"
          ]
        ],
        rules: "\u4FDD\u7559\u5386\u53F2\u5F15\u7528\uFF1B\u505C\u7528\u4E0D\u5220\u9664\uFF1B\u4E1A\u52A1\u5199\u5165\u7EDF\u4E00\u7531\u670D\u52A1\u4E8B\u52A1\u6267\u884C\u3002",
        indexes: [
          [
            "tenant_id",
            "customer_id",
            "ordered_on"
          ],
          [
            "tenant_id",
            "site_id",
            "status",
            "due_on"
          ],
          [
            "tenant_id",
            "customer_id"
          ],
          [
            "tenant_id",
            "legal_entity_id"
          ]
        ],
        nulls_not_distinct_uniques: [],
        check_constraints: [
          {
            columns: [
              "row_version"
            ],
            expression: "row_version >= 1",
            meaning: "\u5E76\u53D1\u7248\u672C\u6B63\u6570"
          },
          {
            columns: [
              "status"
            ],
            expression: "status IN ('draft', 'confirmed', 'released', 'closed', 'cancelled')",
            meaning: "\u53D7\u9650\u72B6\u6001\u6216\u7C7B\u522B\u503C"
          }
        ],
        partial_unique_indexes: [],
        origin: "v0.3",
        record_kind: "\u4E1A\u52A1\u5355\u636E\u6216\u5173\u7CFB",
        storage_owner: "\u79DF\u6237\u4E1A\u52A1\u5206\u7247PostgreSQL",
        partition_status: "\u4FDD\u6301\u666E\u901A\u8868\uFF1B\u5DF2\u660E\u786Ecreated_at\u7528\u9014\uFF0C\u672A\u6765\u6539\u53D8\u987B\u5B8C\u6574\u952E\u4E0E\u5F15\u7528\u4FEE\u8BA2",
        foreign_keys: [
          {
            columns: [
              "tenant_id"
            ],
            target: "tenant",
            target_columns: [
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "site_id"
            ],
            target: "site",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "customer_id"
            ],
            target: "business_partner",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "legal_entity_id"
            ],
            target: "legal_entity",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          }
        ],
        deletion_policy: "\u88AB\u5F15\u7528RESTRICT\uFF1B\u5DF2\u53D1\u5E03\u7248\u672C/\u5DF2\u8FC7\u8D26\u4E8B\u5B9E\u4E0D\u4E1A\u52A1\u5220\u9664\uFF1B\u4E3B\u6570\u636E\u505C\u7528\uFF1B\u8349\u7A3F/\u6280\u672F\u7F13\u5B58\u6309\u4FDD\u7559\u653F\u7B56\u6E05\u7406\u4E14\u5148\u67E5\u5F15\u7528",
        mutation_policy: "\u901A\u8FC7\u6240\u5C5E\u9886\u57DF\u4E8B\u52A1\u4E0E\u4E50\u89C2\u7248\u672C\u63A7\u5236\uFF1B\u6295\u5F71\u7531\u4E8B\u5B9E\u91CD\u5EFA\u4E0D\u63A5\u53D7\u4EBA\u5DE5\u6539\u4F59\u989D\u3002",
        physical_scope: "tenant_shard",
        routing_unit: "tenant_id\uFF1B\u79DF\u6237\u5168\u57DF\u540C\u4E00\u4E1A\u52A1\u5206\u7247",
        partition: null
      }
    },
    sales_order_line: {
      pointer: "/tables/25",
      definition: {
        name: "sales_order_line",
        domain: "\u751F\u4EA7",
        title: "\u5BA2\u6237\u8BA2\u5355\u660E\u7EC6",
        grain: "\u8BA2\u5355\u4E00\u4E2A\u884C\u6B21",
        legacy_tables: [
          "khddnr",
          "khddnrColor"
        ],
        columns: [
          {
            name: "id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u7A33\u5B9A\u6280\u672F\u4E3B\u952E",
            ref: ""
          },
          {
            name: "tenant_id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u6240\u5C5E\u4F01\u4E1A/\u79DF\u6237",
            ref: "tenant"
          },
          {
            name: "created_at",
            type: "timestamptz",
            nullable: false,
            default_sql: "CURRENT_TIMESTAMP",
            description: "\u521B\u5EFA\u65F6\u95F4",
            ref: ""
          },
          {
            name: "updated_at",
            type: "timestamptz",
            nullable: false,
            default_sql: "CURRENT_TIMESTAMP",
            description: "\u6700\u8FD1\u66F4\u65B0\u65F6\u95F4\uFF1B\u4E0D\u53EF\u53D8\u8BB0\u5F55\u4E0D\u66F4\u65B0",
            ref: ""
          },
          {
            name: "row_version",
            type: "bigint",
            nullable: false,
            default_sql: "1",
            description: "\u5E76\u53D1\u7248\u672C\uFF0C\u4FEE\u6539\u65F6\u52A0\u4E00",
            ref: ""
          },
          {
            name: "order_id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u8BA2\u5355",
            ref: "sales_order"
          },
          {
            name: "line_no",
            type: "integer",
            nullable: false,
            default_sql: null,
            description: "\u884C\u6B21",
            ref: ""
          },
          {
            name: "item_id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u4EA7\u54C1",
            ref: "item"
          },
          {
            name: "spec_revision_id",
            type: "uuid",
            nullable: true,
            default_sql: null,
            description: "\u9501\u5B9A\u89C4\u683C",
            ref: "product_spec_revision"
          },
          {
            name: "ordered_qty",
            type: "numeric(20,6)",
            nullable: false,
            default_sql: null,
            description: "\u4E3B\u6570\u91CF",
            ref: ""
          },
          {
            name: "uom_id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u8BA1\u91CF\u5355\u4F4D",
            ref: "uom"
          },
          {
            name: "ordered_pieces",
            type: "bigint",
            nullable: true,
            default_sql: null,
            description: "\u652F\u6570",
            ref: ""
          },
          {
            name: "ordered_weight_kg",
            type: "numeric(20,6)",
            nullable: true,
            default_sql: null,
            description: "\u91CD\u91CFkg",
            ref: ""
          },
          {
            name: "due_on",
            type: "date",
            nullable: false,
            default_sql: null,
            description: "\u884C\u4EA4\u671F",
            ref: ""
          },
          {
            name: "unit_price",
            type: "numeric(20,8)",
            nullable: true,
            default_sql: null,
            description: "\u771F\u5B9E\u5F53\u524D\u5355\u4F4D\u6761\u6B3E\u516B\u4F4D\u4EF7\uFF1B\u603B\u989D\u6761\u6B3E\u4E3ANULL\uFF0C\u4E0D\u5047\u5355\u4F4D\u4EF7",
            ref: ""
          },
          {
            name: "price_basis",
            type: "varchar(64)",
            nullable: true,
            default_sql: null,
            description: "piece/kg/meter/other",
            ref: ""
          },
          {
            name: "tax_rate",
            type: "numeric(12,6)",
            nullable: true,
            default_sql: null,
            description: "\u7A0E\u7387",
            ref: ""
          },
          {
            name: "status",
            type: "varchar(64)",
            nullable: false,
            default_sql: "'open'",
            description: "open/closed/cancelled",
            ref: ""
          },
          {
            name: "price_policy_revision_id",
            type: "uuid",
            nullable: true,
            default_sql: null,
            description: "\u8349\u7A3F\u53EF\u7A7A\uFF1B\u4EF7\u683C\u786E\u8BA4\u540E\u51BB\u7ED3",
            ref: "price_rule_revision"
          },
          {
            name: "current_commercial_terms_id",
            type: "uuid",
            nullable: true,
            default_sql: null,
            description: "\u5F53\u524D\u5DF2\u51C6\u5546\u4E1A\u7248\u5BFC\u822A",
            ref: "order_commercial_terms_revision"
          }
        ],
        primary_key: [
          "id"
        ],
        unique: [
          [
            "tenant_id",
            "id"
          ],
          [
            "tenant_id",
            "order_id",
            "line_no"
          ],
          [
            "tenant_id",
            "order_id",
            "id"
          ],
          [
            "tenant_id",
            "id",
            "uom_id"
          ],
          [
            "tenant_id",
            "id",
            "order_id",
            "uom_id"
          ]
        ],
        rules: "\u884C\u6B21>0\uFF1B\u8BA2\u91CF>0\uFF1B\u786E\u8BA4\u524D\u89C4\u683C\u548C\u8BA1\u91CF\u57FA\u51C6\u5FC5\u5B9A\u660E\u786E\uFF1B\u5B9E\u53D1\u6570\u91CF\u901A\u8FC7\u53D1\u8D27\u5206\u914D\u63A8\u5BFC\uFF0C\u4E0D\u91CD\u590D\u7EF4\u62A4\u591A\u4E2A\u7D2F\u8BA1\u5B57\u6BB5\u3002",
        indexes: [
          [
            "tenant_id",
            "item_id"
          ],
          [
            "tenant_id",
            "spec_revision_id"
          ],
          [
            "tenant_id",
            "uom_id"
          ],
          [
            "tenant_id",
            "price_policy_revision_id"
          ]
        ],
        nulls_not_distinct_uniques: [],
        check_constraints: [
          {
            columns: [
              "row_version"
            ],
            expression: "row_version >= 1",
            meaning: "\u5E76\u53D1\u7248\u672C\u6B63\u6570"
          },
          {
            columns: [
              "line_no"
            ],
            expression: "line_no > 0",
            meaning: "\u5E8F\u53F7\u6B63\u6570"
          },
          {
            columns: [
              "ordered_qty"
            ],
            expression: "ordered_qty <> 'NaN'::numeric",
            meaning: "\u62D2\u7EDDNaN\uFF1B\u6709\u7CBE\u5EA6\u7684numeric\u4E0D\u80FD\u5B58Infinity"
          },
          {
            columns: [
              "ordered_weight_kg"
            ],
            expression: "ordered_weight_kg <> 'NaN'::numeric",
            meaning: "\u62D2\u7EDDNaN\uFF1B\u6709\u7CBE\u5EA6\u7684numeric\u4E0D\u80FD\u5B58Infinity"
          },
          {
            columns: [
              "unit_price"
            ],
            expression: "unit_price <> 'NaN'::numeric",
            meaning: "\u62D2\u7EDDNaN\uFF1B\u6709\u7CBE\u5EA6\u7684numeric\u4E0D\u80FD\u5B58Infinity"
          },
          {
            columns: [
              "price_basis"
            ],
            expression: "price_basis IN ('piece', 'kg', 'meter', 'other')",
            meaning: "\u53D7\u9650\u72B6\u6001\u6216\u7C7B\u522B\u503C"
          },
          {
            columns: [
              "tax_rate"
            ],
            expression: "tax_rate <> 'NaN'::numeric",
            meaning: "\u62D2\u7EDDNaN\uFF1B\u6709\u7CBE\u5EA6\u7684numeric\u4E0D\u80FD\u5B58Infinity"
          },
          {
            columns: [
              "status"
            ],
            expression: "status IN ('open', 'closed', 'cancelled')",
            meaning: "\u53D7\u9650\u72B6\u6001\u6216\u7C7B\u522B\u503C"
          }
        ],
        partial_unique_indexes: [],
        origin: "v0.3",
        record_kind: "\u4E1A\u52A1\u5355\u636E\u6216\u5173\u7CFB",
        storage_owner: "\u79DF\u6237\u4E1A\u52A1\u5206\u7247PostgreSQL",
        partition_status: "\u4FDD\u6301\u666E\u901A\u8868\uFF1B\u5DF2\u660E\u786Ecreated_at\u7528\u9014\uFF0C\u672A\u6765\u6539\u53D8\u987B\u5B8C\u6574\u952E\u4E0E\u5F15\u7528\u4FEE\u8BA2",
        foreign_keys: [
          {
            columns: [
              "tenant_id"
            ],
            target: "tenant",
            target_columns: [
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "order_id"
            ],
            target: "sales_order",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "item_id"
            ],
            target: "item",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "spec_revision_id"
            ],
            target: "product_spec_revision",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "uom_id"
            ],
            target: "uom",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "price_policy_revision_id"
            ],
            target: "price_rule_revision",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "id",
              "current_commercial_terms_id"
            ],
            target: "order_commercial_terms_revision",
            target_columns: [
              "tenant_id",
              "order_line_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: true,
            initially_deferred: true
          }
        ],
        deletion_policy: "\u88AB\u5F15\u7528RESTRICT\uFF1B\u5DF2\u53D1\u5E03\u7248\u672C/\u5DF2\u8FC7\u8D26\u4E8B\u5B9E\u4E0D\u4E1A\u52A1\u5220\u9664\uFF1B\u4E3B\u6570\u636E\u505C\u7528\uFF1B\u8349\u7A3F/\u6280\u672F\u7F13\u5B58\u6309\u4FDD\u7559\u653F\u7B56\u6E05\u7406\u4E14\u5148\u67E5\u5F15\u7528",
        mutation_policy: "\u901A\u8FC7\u6240\u5C5E\u9886\u57DF\u4E8B\u52A1\u4E0E\u4E50\u89C2\u7248\u672C\u63A7\u5236\uFF1B\u6295\u5F71\u7531\u4E8B\u5B9E\u91CD\u5EFA\u4E0D\u63A5\u53D7\u4EBA\u5DE5\u6539\u4F59\u989D\u3002",
        physical_scope: "tenant_shard",
        routing_unit: "tenant_id\uFF1B\u79DF\u6237\u5168\u57DF\u540C\u4E00\u4E1A\u52A1\u5206\u7247",
        partition: null
      }
    },
    domain_draft: {
      pointer: "/tables/276",
      definition: {
        name: "domain_draft",
        domain: "U21\u5171\u6027\u5408\u540C\u4E0E\u8349\u7A3F\u8BFB\u53D6",
        title: "\u9886\u57DF\u8349\u7A3F\u5168\u65F6\u95F4\u8EAB\u4EFD",
        grain: "\u4E00\u4EFD\u72EC\u7ACB\u5F85\u7F16\u8F91/\u8F6C\u6362\u610F\u56FE",
        columns: [
          {
            name: "id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u5168\u65F6\u95F4\u7A33\u5B9A\u8EAB\u4EFD",
            ref: ""
          },
          {
            name: "tenant_id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u53EF\u4FE1\u672C\u5730\u79DF\u6237",
            ref: "tenant"
          },
          {
            name: "created_at",
            type: "timestamptz",
            nullable: false,
            default_sql: "CURRENT_TIMESTAMP",
            description: "\u670D\u52A1\u5668\u521D\u6B21\u767B\u8BB0\u65F6\u95F4\uFF0C\u4E0D\u662F\u4E1A\u52A1\u65E5",
            ref: ""
          },
          {
            name: "created_by",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u53EF\u4FE1\u6267\u884C\u8005\u6216\u5177\u540D\u670D\u52A1\u8EAB\u4EFD",
            ref: "user_account"
          },
          {
            name: "draft_kind",
            type: "varchar(64)",
            nullable: false,
            default_sql: null,
            description: "\u6CE8\u518C\u7C7B\u578B\uFF0C\u975E\u4EFB\u610F\u8868",
            ref: ""
          },
          {
            name: "create_key",
            type: "varchar(128)",
            nullable: false,
            default_sql: null,
            description: "\u539F\u521B\u5EFA\u6765\u6E90\u952E",
            ref: ""
          },
          {
            name: "creator_id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u53EF\u4FE1\u8349\u7A3F\u521B\u5EFA\u8005",
            ref: "user_account"
          },
          {
            name: "current_revision_id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u672C\u8349\u7A3F\u5F53\u524D\u4E0D\u53EF\u53D8\u7248",
            ref: "domain_draft_revision"
          },
          {
            name: "version",
            type: "bigint",
            nullable: false,
            default_sql: null,
            description: "\u8EAB\u4EFD\u72B6\u6001\u4E50\u89C2\u7248\u672C",
            ref: ""
          },
          {
            name: "state",
            type: "varchar(32)",
            nullable: false,
            default_sql: null,
            description: "draft/submitted/approved/rejected/withdrawn/cancelled/converted",
            ref: ""
          },
          {
            name: "converted_receipt_id",
            type: "uuid",
            nullable: true,
            default_sql: null,
            description: "\u771F\u5B9E\u6B63\u5F0F\u8F6C\u6362\u547D\u4EE4\u56DE\u6267",
            ref: "command_receipt"
          }
        ],
        origin: "U21\u6574\u5408\u5DE5\u4F5C\u7A3F.1",
        primary_key: [
          "id"
        ],
        unique: [
          [
            "tenant_id",
            "id"
          ],
          [
            "tenant_id",
            "creator_id",
            "draft_kind",
            "create_key"
          ]
        ],
        check_constraints: [
          {
            columns: [
              "version"
            ],
            expression: "version>0",
            meaning: "\u8349\u7A3F\u8EAB\u4EFD\u6B63\u7248\u672C"
          },
          {
            columns: [
              "state"
            ],
            expression: "state IN ('draft','submitted','approved','rejected','withdrawn','cancelled','converted')",
            meaning: "\u53D7\u63A7\u6CE8\u518C\u72B6\u6001\uFF0C\u4E0D\u63A5\u53D7\u81EA\u7531\u503C"
          }
        ],
        indexes: [
          [
            "tenant_id"
          ],
          [
            "tenant_id",
            "created_by"
          ],
          [
            "tenant_id",
            "creator_id"
          ],
          [
            "tenant_id",
            "current_revision_id"
          ],
          [
            "tenant_id",
            "converted_receipt_id"
          ],
          [
            "tenant_id",
            "id",
            "current_revision_id"
          ]
        ],
        partial_unique_indexes: [],
        nulls_not_distinct_uniques: [],
        legacy_tables: [],
        record_kind: "\u8FFD\u52A0\u7248\u672C/\u53D7\u63A7\u5173\u7CFB",
        rules: "\u72B6\u6001\u5F52\u8349\u7A3F\u9886\u57DF\uFF1BJSON\u6B63\u6587\u4E0D\u662F\u6B63\u5F0F\u4F59\u989D/\u72B6\u6001\u3002\u5F53\u524D\u7248\u5FC5\u987B\u5C5E\u4E8E\u672Cdraft\uFF1B\u6240\u6709\u5F15\u7528\u540Ctenant\u3002",
        storage_owner: "\u79DF\u6237\u4E1A\u52A1\u5206\u7247PostgreSQL",
        physical_scope: "tenant_shard",
        routing_unit: "tenant_id\uFF1B\u79DF\u6237\u5168\u57DF\u540C\u4E00\u4E1A\u52A1\u5206\u7247",
        partition: null,
        partition_status: "\u666E\u901A\u5168\u65F6\u95F4\u5BF9\u8C61\uFF1Bcreated_at\u7559\u5B58/\u6392\u5E8F\u7528\u9014\u5DF2\u660E\u786E\uFF1B\u672A\u6765\u5206\u533A\u987B\u540C\u65F6\u8EAB\u4EFD\u951A/\u5168\u5F15\u7528\u8BBE\u8BA1",
        deletion_policy: "\u4E1A\u52A1\u6709\u6548\u7248/\u5F15\u7528/\u9632\u91CD\u8EAB\u4EFD\u4FDD\u7559\uFF1B\u4EC5\u6709\u754C\u6295\u5F71\u5B57\u8282\u53EF\u6E05\uFF0C\u6B63\u5F0F\u4E0E\u53D7\u9650\u7B7E\u6536\u4E0D\u968F\u7F13\u5B58\u6E05\u7406",
        mutation_policy: "\u6B63\u6587\u4E0E\u6765\u6E90\u6458\u8981\u4E0D\u53EF\u8986\u76D6\uFF1B\u4EC5\u53D7\u63A7\u72B6\u6001/\u7248\u672C\u94FE\u4E0E\u5931\u6548\u4E8B\u4EF6\uFF0C\u6B63\u5F0F\u5F15\u7528RESTRICT",
        foreign_keys: [
          {
            columns: [
              "tenant_id"
            ],
            target: "tenant",
            target_columns: [
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "created_by"
            ],
            target: "user_account",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "creator_id"
            ],
            target: "user_account",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "converted_receipt_id"
            ],
            target: "command_receipt",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "id",
              "current_revision_id"
            ],
            target: "domain_draft_revision",
            target_columns: [
              "tenant_id",
              "draft_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: true,
            initially_deferred: true
          }
        ]
      }
    },
    domain_draft_revision: {
      pointer: "/tables/277",
      definition: {
        name: "domain_draft_revision",
        domain: "U21\u5171\u6027\u5408\u540C\u4E0E\u8349\u7A3F\u8BFB\u53D6",
        title: "\u9886\u57DF\u8349\u7A3F\u4E0D\u53EF\u53D8\u6B63\u6587",
        grain: "\u4E00\u4E2A\u8349\u7A3F\u4E00\u6B21\u5B8C\u6574\u7F16\u8F91\u4FEE\u8BA2",
        columns: [
          {
            name: "id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u5168\u65F6\u95F4\u7A33\u5B9A\u8EAB\u4EFD",
            ref: ""
          },
          {
            name: "tenant_id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u53EF\u4FE1\u672C\u5730\u79DF\u6237",
            ref: "tenant"
          },
          {
            name: "created_at",
            type: "timestamptz",
            nullable: false,
            default_sql: "CURRENT_TIMESTAMP",
            description: "\u670D\u52A1\u5668\u521D\u6B21\u767B\u8BB0\u65F6\u95F4\uFF0C\u4E0D\u662F\u4E1A\u52A1\u65E5",
            ref: ""
          },
          {
            name: "created_by",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u53EF\u4FE1\u6267\u884C\u8005\u6216\u5177\u540D\u670D\u52A1\u8EAB\u4EFD",
            ref: "user_account"
          },
          {
            name: "draft_id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u771F\u5B9E\u8349\u7A3F\u8EAB\u4EFD",
            ref: "domain_draft"
          },
          {
            name: "revision_no",
            type: "integer",
            nullable: false,
            default_sql: null,
            description: "\u672C\u8349\u7A3F\u9012\u589E\u7248",
            ref: ""
          },
          {
            name: "command_revision_id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u521B\u5EFA/\u4FEE\u6539\u4E13\u7528\u5408\u540C",
            ref: "contract_command_revision"
          },
          {
            name: "schema_revision_id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u9886\u57DF\u4E25\u683C\u6B63\u6587Schema",
            ref: "contract_schema_revision"
          },
          {
            name: "previous_revision_id",
            type: "uuid",
            nullable: true,
            default_sql: null,
            description: "\u540C\u8349\u7A3F\u539F\u7248",
            ref: "domain_draft_revision"
          },
          {
            name: "payload",
            type: "jsonb",
            nullable: false,
            default_sql: null,
            description: "\u5B8C\u6574typed\u6B63\u6587\u5FEB\u7167\uFF0C\u4E0D\u662FJSON patch/\u81EA\u7531\u5C5E\u6027",
            ref: ""
          },
          {
            name: "content_digest",
            type: "varchar(64)",
            nullable: false,
            default_sql: null,
            description: "\u89C4\u8303\u6B63\u6587/\u884C/\u5F15\u7528\u6458\u8981",
            ref: ""
          },
          {
            name: "legal_entity_id",
            type: "uuid",
            nullable: true,
            default_sql: null,
            description: "\u8D22\u52A1\u7C7B\u4E3B\u4F53\uFF0C\u5176\u4ED6\u7C7B\u53EF\u4E0D\u9002\u7528",
            ref: "legal_entity"
          },
          {
            name: "business_date",
            type: "date",
            nullable: true,
            default_sql: null,
            description: "\u771F\u5B9E\u7ECF\u8425\u65E5\uFF0C\u4E0D\u51B3\u5B9A\u5206\u533A",
            ref: ""
          }
        ],
        origin: "U21\u6574\u5408\u5DE5\u4F5C\u7A3F.1",
        primary_key: [
          "id"
        ],
        unique: [
          [
            "tenant_id",
            "id"
          ],
          [
            "tenant_id",
            "draft_id",
            "revision_no"
          ],
          [
            "tenant_id",
            "draft_id",
            "id"
          ],
          [
            "tenant_id",
            "draft_id",
            "command_revision_id",
            "schema_revision_id",
            "content_digest",
            "id"
          ],
          [
            "tenant_id",
            "id",
            "schema_revision_id",
            "content_digest"
          ],
          [
            "tenant_id",
            "id",
            "legal_entity_id"
          ],
          [
            "tenant_id",
            "id",
            "draft_id"
          ]
        ],
        check_constraints: [
          {
            columns: [
              "revision_no"
            ],
            expression: "revision_no>0",
            meaning: "\u4FEE\u8BA2\u6B63\u6570"
          },
          {
            columns: [
              "previous_revision_id",
              "id"
            ],
            expression: "previous_revision_id IS NULL OR previous_revision_id<>id",
            meaning: "\u7981\u6B62\u81EA\u66FF\u4EE3"
          },
          {
            columns: [
              "payload"
            ],
            expression: "jsonb_typeof(payload)='object'",
            meaning: "\u4E25\u683C\u5BF9\u8C61\u5FEB\u7167\uFF1B\u5B8C\u6574Shape\u7531\u53D7\u63A7Schema\u5B88\u536B\uFF0C\u4E0D\u4EE3\u8868PG\u8FD0\u884CJSON Schema"
          },
          {
            columns: [
              "content_digest"
            ],
            expression: "content_digest ~ '^[0-9a-f]{64}$'",
            meaning: "\u56FA\u5B9A\u89C4\u8303sha256\u6458\u8981\uFF0C\u4E0D\u63A5\u6536\u8868\u8FBE\u5F0F"
          }
        ],
        indexes: [
          [
            "tenant_id"
          ],
          [
            "tenant_id",
            "created_by"
          ],
          [
            "tenant_id",
            "draft_id"
          ],
          [
            "tenant_id",
            "command_revision_id"
          ],
          [
            "tenant_id",
            "schema_revision_id"
          ],
          [
            "tenant_id",
            "previous_revision_id"
          ],
          [
            "tenant_id",
            "legal_entity_id"
          ],
          [
            "tenant_id",
            "draft_id",
            "previous_revision_id"
          ]
        ],
        partial_unique_indexes: [],
        nulls_not_distinct_uniques: [],
        legacy_tables: [],
        record_kind: "\u8FFD\u52A0\u7248\u672C/\u53D7\u63A7\u5173\u7CFB",
        rules: "\u5173\u7CFB\u5F15\u7528\u548C\u7A33\u5B9A\u884C\u952E\u5FC5\u987B\u89E3\u6790\u5230\u4E0B\u65B9\u660E\u786E\u5173\u7CFB\uFF0C\u4E0D\u53EA\u85CFpayload\uFF1B\u6B63\u6587\u4E0D\u53EF\u8986\u76D6\uFF0C\u89D2\u8272\u53EA\u80FD\u5728\u9650\u5B9A\u7248\u672C\u4E0A\u63D0\u4EA4\u3002",
        storage_owner: "\u79DF\u6237\u4E1A\u52A1\u5206\u7247PostgreSQL",
        physical_scope: "tenant_shard",
        routing_unit: "tenant_id\uFF1B\u79DF\u6237\u5168\u57DF\u540C\u4E00\u4E1A\u52A1\u5206\u7247",
        partition: null,
        partition_status: "\u666E\u901A\u5168\u65F6\u95F4\u5BF9\u8C61\uFF1Bcreated_at\u7559\u5B58/\u6392\u5E8F\u7528\u9014\u5DF2\u660E\u786E\uFF1B\u672A\u6765\u5206\u533A\u987B\u540C\u65F6\u8EAB\u4EFD\u951A/\u5168\u5F15\u7528\u8BBE\u8BA1",
        deletion_policy: "\u4E1A\u52A1\u6709\u6548\u7248/\u5F15\u7528/\u9632\u91CD\u8EAB\u4EFD\u4FDD\u7559\uFF1B\u4EC5\u6709\u754C\u6295\u5F71\u5B57\u8282\u53EF\u6E05\uFF0C\u6B63\u5F0F\u4E0E\u53D7\u9650\u7B7E\u6536\u4E0D\u968F\u7F13\u5B58\u6E05\u7406",
        mutation_policy: "\u6B63\u6587\u4E0E\u6765\u6E90\u6458\u8981\u4E0D\u53EF\u8986\u76D6\uFF1B\u4EC5\u53D7\u63A7\u72B6\u6001/\u7248\u672C\u94FE\u4E0E\u5931\u6548\u4E8B\u4EF6\uFF0C\u6B63\u5F0F\u5F15\u7528RESTRICT",
        foreign_keys: [
          {
            columns: [
              "tenant_id"
            ],
            target: "tenant",
            target_columns: [
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "created_by"
            ],
            target: "user_account",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "draft_id"
            ],
            target: "domain_draft",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: true,
            initially_deferred: true
          },
          {
            columns: [
              "tenant_id",
              "command_revision_id"
            ],
            target: "contract_command_revision",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "schema_revision_id"
            ],
            target: "contract_schema_revision",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "legal_entity_id"
            ],
            target: "legal_entity",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "draft_id",
              "previous_revision_id"
            ],
            target: "domain_draft_revision",
            target_columns: [
              "tenant_id",
              "draft_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: true,
            initially_deferred: true
          }
        ]
      }
    },
    domain_draft_line: {
      pointer: "/tables/278",
      definition: {
        name: "domain_draft_line",
        domain: "U21\u5171\u6027\u5408\u540C\u4E0E\u8349\u7A3F\u8BFB\u53D6",
        title: "\u8349\u7A3F\u7A33\u5B9A\u884C\u8EAB\u4EFD\u53CA\u7248",
        grain: "\u8349\u7A3F\u4FEE\u8BA2\u4E00\u4E2A\u6CE8\u518C\u884C",
        columns: [
          {
            name: "id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u5168\u65F6\u95F4\u7A33\u5B9A\u8EAB\u4EFD",
            ref: ""
          },
          {
            name: "tenant_id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u53EF\u4FE1\u672C\u5730\u79DF\u6237",
            ref: "tenant"
          },
          {
            name: "created_at",
            type: "timestamptz",
            nullable: false,
            default_sql: "CURRENT_TIMESTAMP",
            description: "\u670D\u52A1\u5668\u521D\u6B21\u767B\u8BB0\u65F6\u95F4\uFF0C\u4E0D\u662F\u4E1A\u52A1\u65E5",
            ref: ""
          },
          {
            name: "created_by",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u53EF\u4FE1\u6267\u884C\u8005\u6216\u5177\u540D\u670D\u52A1\u8EAB\u4EFD",
            ref: "user_account"
          },
          {
            name: "draft_revision_id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u4E0D\u53EF\u53D8\u6B63\u6587\u7248",
            ref: "domain_draft_revision"
          },
          {
            name: "client_line_key",
            type: "varchar(128)",
            nullable: false,
            default_sql: null,
            description: "\u540C\u8349\u7A3F\u7A33\u5B9A\u884C\u952E\uFF0C\u4E0D\u80FD\u6539\u952E\u5192\u65B0\u6765\u6E90",
            ref: ""
          },
          {
            name: "line_no",
            type: "integer",
            nullable: false,
            default_sql: null,
            description: "\u5C55\u793A\u987A\u5E8F\uFF0C\u975E\u771F\u5B9E\u8EAB\u4EFD",
            ref: ""
          },
          {
            name: "schema_revision_id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u8BE5\u7C7B\u578B\u884C\u4E25\u683C\u7ED3\u6784",
            ref: "contract_schema_revision"
          },
          {
            name: "line_payload",
            type: "jsonb",
            nullable: false,
            default_sql: null,
            description: "\u539F\u5408\u540C\u5355\u4E00\u7C7B\u578B\u884C\uFF0C\u4E0D\u5BB9\u672A\u6CE8\u518C\u952E",
            ref: ""
          },
          {
            name: "line_digest",
            type: "varchar(64)",
            nullable: false,
            default_sql: null,
            description: "\u89C4\u8303\u884C\u6458\u8981",
            ref: ""
          },
          {
            name: "line_kind",
            type: "varchar(32)",
            nullable: false,
            default_sql: "'flat'",
            description: "flat/quality_group/quality_standard\uFF0C\u7531\u6B63\u6587\u7C7B\u578B\u670D\u52A1\u6D3E\u751F",
            ref: ""
          },
          {
            name: "parent_line_id",
            type: "uuid",
            nullable: true,
            default_sql: null,
            description: "quality_standard\u540C\u4FEE\u8BA2\u771F\u5B9E\u7EC4\u7236",
            ref: "domain_draft_line"
          },
          {
            name: "parent_line_kind",
            type: "varchar(32)",
            nullable: true,
            default_sql: null,
            description: "\u771F\u5B9E\u7236kind\u56FA\u5B9Aquality_group",
            ref: ""
          }
        ],
        origin: "U21\u6574\u5408\u5DE5\u4F5C\u7A3F.1",
        primary_key: [
          "id"
        ],
        unique: [
          [
            "tenant_id",
            "id"
          ],
          [
            "tenant_id",
            "draft_revision_id",
            "id"
          ],
          [
            "tenant_id",
            "draft_revision_id",
            "parent_line_id",
            "client_line_key"
          ],
          [
            "tenant_id",
            "id",
            "draft_revision_id",
            "line_kind"
          ],
          [
            "tenant_id",
            "id",
            "draft_revision_id",
            "parent_line_id"
          ],
          [
            "tenant_id",
            "id",
            "draft_revision_id",
            "parent_line_id",
            "line_kind"
          ],
          [
            "tenant_id",
            "id",
            "draft_revision_id",
            "client_line_key",
            "schema_revision_id",
            "line_digest"
          ],
          [
            "tenant_id",
            "id",
            "draft_revision_id"
          ]
        ],
        check_constraints: [
          {
            columns: [
              "line_no"
            ],
            expression: "line_no>0",
            meaning: "\u5C55\u793A\u884C\u53F7\u6B63\u6570"
          },
          {
            columns: [
              "line_payload"
            ],
            expression: "jsonb_typeof(line_payload)='object'",
            meaning: "\u4E25\u683C\u5BF9\u8C61\u5FEB\u7167\uFF1B\u5B8C\u6574Shape\u7531\u53D7\u63A7Schema\u5B88\u536B\uFF0C\u4E0D\u4EE3\u8868PG\u8FD0\u884CJSON Schema"
          },
          {
            columns: [
              "line_digest"
            ],
            expression: "line_digest ~ '^[0-9a-f]{64}$'",
            meaning: "\u56FA\u5B9A\u89C4\u8303sha256\u6458\u8981\uFF0C\u4E0D\u63A5\u6536\u8868\u8FBE\u5F0F"
          },
          {
            columns: [
              "line_kind",
              "parent_line_id",
              "parent_line_kind"
            ],
            expression: "(line_kind IN ('flat','quality_group','profile_member') AND parent_line_id IS NULL AND parent_line_kind IS NULL) OR (line_kind='quality_standard' AND parent_line_id IS NOT NULL AND parent_line_kind IS NOT NULL AND parent_line_kind='quality_group')",
            meaning: "\u539Fflat/quality_group\u53CA\u65B0profile_member\u4E3A\u6839\uFF1Bquality_standard\u4FDD\u771F\u5B9E\u540C\u4FEE\u8BA2quality_group\u7236"
          }
        ],
        indexes: [
          [
            "tenant_id"
          ],
          [
            "tenant_id",
            "created_by"
          ],
          [
            "tenant_id",
            "draft_revision_id"
          ],
          [
            "tenant_id",
            "schema_revision_id"
          ],
          [
            "tenant_id",
            "parent_line_id"
          ]
        ],
        partial_unique_indexes: [],
        nulls_not_distinct_uniques: [
          [
            "tenant_id",
            "draft_revision_id",
            "parent_line_id",
            "client_line_key"
          ]
        ],
        legacy_tables: [],
        record_kind: "\u8FFD\u52A0\u7248\u672C/\u53D7\u63A7\u5173\u7CFB",
        rules: "\u8DE8\u7248\u672C\u76F8\u540ClineKey\u4FDD\u7559\u6765\u6E90\uFF0C\u5220\u9664/\u4FEE\u6539\u5F71\u54CD\u53E6\u590D\u6838\uFF1B\u6BCF\u7C7B\u6570\u91CF\u5355\u4F4D/\u91D1\u989D/\u6765\u6E90\u7531\u6B63\u5F0F\u9886\u57DF\u5B57\u6BB5\u77E9\u9635\u627F\u63A5\u3002\uFF1B222\u540C\u5C42\u552F\u4E00\uFF0Cgroup\u771F\u5B9E\u6839/standard\u540C\u4FEE\u8BA2\u7EC4\u7236\uFF0C\u65E7flat\u6839\u552F\u4E00\u4FDD\u6301\uFF0C\u4E0D\u62FC\u63A5/\u622A\u65AD\u5BA2\u6237\u7AEFkey\u3002",
        storage_owner: "\u79DF\u6237\u4E1A\u52A1\u5206\u7247PostgreSQL",
        physical_scope: "tenant_shard",
        routing_unit: "tenant_id\uFF1B\u79DF\u6237\u5168\u57DF\u540C\u4E00\u4E1A\u52A1\u5206\u7247",
        partition: null,
        partition_status: "\u666E\u901A\u5168\u65F6\u95F4\u5BF9\u8C61\uFF1Bcreated_at\u7559\u5B58/\u6392\u5E8F\u7528\u9014\u5DF2\u660E\u786E\uFF1B\u672A\u6765\u5206\u533A\u987B\u540C\u65F6\u8EAB\u4EFD\u951A/\u5168\u5F15\u7528\u8BBE\u8BA1",
        deletion_policy: "\u4E1A\u52A1\u6709\u6548\u7248/\u5F15\u7528/\u9632\u91CD\u8EAB\u4EFD\u4FDD\u7559\uFF1B\u4EC5\u6709\u754C\u6295\u5F71\u5B57\u8282\u53EF\u6E05\uFF0C\u6B63\u5F0F\u4E0E\u53D7\u9650\u7B7E\u6536\u4E0D\u968F\u7F13\u5B58\u6E05\u7406",
        mutation_policy: "135\u6B63\u5F0F\u767B\u8BB0\u540E\u672C\u884C\u6B63\u6587\u3001\u5173\u7CFB\u8EAB\u4EFD/\u539F\u503C\u56FA\u5B9A\uFF1B\u4FEE\u6539\u8FFD\u52A0\u65B0\u4FEE\u8BA2/\u539F\u53CD\u5411/\u65B0\u4E8B\u5B9E\uFF0C\u7531\u6240\u5C5E\u7236\u6E90\u548C\u5B9E\u9645\u989D\u5EA6\u4E8B\u52A1\u4FDD\u62A4\uFF0C\u4E0D\u7269\u7406\u8986\u5199\u5386\u53F2\u3002",
        foreign_keys: [
          {
            columns: [
              "tenant_id"
            ],
            target: "tenant",
            target_columns: [
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "created_by"
            ],
            target: "user_account",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "draft_revision_id"
            ],
            target: "domain_draft_revision",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "schema_revision_id"
            ],
            target: "contract_schema_revision",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "parent_line_id",
              "draft_revision_id",
              "parent_line_kind"
            ],
            target: "domain_draft_line",
            target_columns: [
              "tenant_id",
              "id",
              "draft_revision_id",
              "line_kind"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          }
        ]
      }
    },
    domain_draft_reference: {
      pointer: "/tables/279",
      definition: {
        name: "domain_draft_reference",
        domain: "U21\u5171\u6027\u5408\u540C\u4E0E\u8349\u7A3F\u8BFB\u53D6",
        title: "\u8349\u7A3F\u771F\u6B63\u4E1A\u52A1\u5F15\u7528",
        grain: "\u4E00\u5904typed\u8DEF\u5F84\u7684\u771F\u5B9E\u4E3B\u4F53\u7248",
        columns: [
          {
            name: "id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u5168\u65F6\u95F4\u7A33\u5B9A\u8EAB\u4EFD",
            ref: ""
          },
          {
            name: "tenant_id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u53EF\u4FE1\u672C\u5730\u79DF\u6237",
            ref: "tenant"
          },
          {
            name: "created_at",
            type: "timestamptz",
            nullable: false,
            default_sql: "CURRENT_TIMESTAMP",
            description: "\u670D\u52A1\u5668\u521D\u6B21\u767B\u8BB0\u65F6\u95F4\uFF0C\u4E0D\u662F\u4E1A\u52A1\u65E5",
            ref: ""
          },
          {
            name: "created_by",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u53EF\u4FE1\u6267\u884C\u8005\u6216\u5177\u540D\u670D\u52A1\u8EAB\u4EFD",
            ref: "user_account"
          },
          {
            name: "draft_revision_id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u4E0D\u53EF\u53D8\u8349\u7A3F\u7248",
            ref: "domain_draft_revision"
          },
          {
            name: "draft_line_id",
            type: "uuid",
            nullable: true,
            default_sql: null,
            description: "\u884C\u5F15\u7528\uFF1B\u5934\u5F15\u7528\u4E3Anull",
            ref: "domain_draft_line"
          },
          {
            name: "reference_path",
            type: "varchar(256)",
            nullable: false,
            default_sql: null,
            description: "\u6CE8\u518CSchema\u786E\u5B9A\u8DEF\u5F84\uFF0C\u975E\u7528\u6237\u8868\u540D",
            ref: ""
          },
          {
            name: "reference_kind",
            type: "varchar(128)",
            nullable: false,
            default_sql: null,
            description: "\u53D7\u63A7\u5F15\u7528\u7C7B\u522B\u4E0Esubject_kind\u6838\u5BF9",
            ref: ""
          },
          {
            name: "subject_id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u6709\u9650\u771FFK\u4E3B\u4F53\u6865",
            ref: "business_subject"
          },
          {
            name: "expected_version",
            type: "bigint",
            nullable: true,
            default_sql: null,
            description: "\u5F15\u7528\u65F6\u771F\u5B9E\u7248\u672C",
            ref: ""
          },
          {
            name: "purpose",
            type: "varchar(128)",
            nullable: false,
            default_sql: null,
            description: "\u6765\u6E90/\u76EE\u6807/\u5355\u4F4D/\u89D2\u8272\u7528\u9014",
            ref: ""
          },
          {
            name: "target_kind",
            type: "varchar(64)",
            nullable: false,
            default_sql: null,
            description: "\u771F\u5B9E\u6865\u76EE\u6807\u79CD\u7C7B\uFF0C\u4E0D\u662F\u5F15\u7528\u7C7B\u522B",
            ref: ""
          },
          {
            name: "reference_mode",
            type: "varchar(24)",
            nullable: false,
            default_sql: "'cas'",
            description: "\u4EA7\u54C1\u767B\u8BB0cas/immutable_identity/content",
            ref: ""
          },
          {
            name: "content_schema_revision_id",
            type: "uuid",
            nullable: true,
            default_sql: null,
            description: "\u56FA\u5B9A\u5185\u5BB9\u89C4\u8303\u955C\u50CF\uFF0C\u4E0D\u662Frequest Schema",
            ref: "contract_schema_revision"
          },
          {
            name: "content_digest",
            type: "varchar(64)",
            nullable: true,
            default_sql: null,
            description: "\u8BE5\u56FA\u5B9A\u5185\u5BB9\u89C4\u8303\u7684\u771F\u5B9Edigest",
            ref: ""
          }
        ],
        origin: "U21\u6574\u5408\u5DE5\u4F5C\u7A3F.1",
        primary_key: [
          "id"
        ],
        unique: [
          [
            "tenant_id",
            "id"
          ],
          [
            "tenant_id",
            "draft_revision_id",
            "reference_path"
          ]
        ],
        check_constraints: [
          {
            columns: [
              "reference_mode",
              "expected_version",
              "content_schema_revision_id",
              "content_digest"
            ],
            expression: "(reference_mode='cas' AND expected_version IS NOT NULL AND expected_version>0 AND content_schema_revision_id IS NULL AND content_digest IS NULL) OR (reference_mode='immutable_identity' AND expected_version IS NULL AND content_schema_revision_id IS NULL AND content_digest IS NULL) OR (reference_mode='content' AND expected_version IS NULL AND content_schema_revision_id IS NOT NULL AND content_digest IS NOT NULL AND content_digest ~ '^[0-9a-f]{64}$')",
            meaning: "\u4E09\u6A21\u5F0F\u5B8C\u6574\u7A7A\u503C\u5B88\u536B\uFF0C\u7981\u6B62\u9ED8\u8BA4\u5047CAS\u6216\u65E0\u89C4\u8303hash"
          }
        ],
        indexes: [
          [
            "tenant_id"
          ],
          [
            "tenant_id",
            "created_by"
          ],
          [
            "tenant_id",
            "draft_revision_id"
          ],
          [
            "tenant_id",
            "draft_line_id"
          ],
          [
            "tenant_id",
            "subject_id"
          ],
          [
            "tenant_id",
            "draft_revision_id",
            "draft_line_id"
          ],
          [
            "tenant_id",
            "subject_id",
            "target_kind"
          ],
          [
            "tenant_id",
            "target_kind",
            "reference_mode"
          ],
          [
            "tenant_id",
            "content_schema_revision_id"
          ]
        ],
        partial_unique_indexes: [],
        nulls_not_distinct_uniques: [],
        legacy_tables: [],
        record_kind: "\u8FFD\u52A0\u7248\u672C/\u53D7\u63A7\u5173\u7CFB",
        rules: "\u884C\u5FC5\u987B\u540Crevision\uFF0C\u8DEF\u5F84\u4ECE\u89E3\u6790\u5668\u4EA7\u751F\u3001\u6BCF\u5FC5\u9700\u4E1A\u52A1ID\u5FC5\u987B\u89C4\u8303\u5F15\u7528\uFF0C\u4E0D\u5141\u8BB8payload\u85CF\u672A\u89E3\u6790\u8EAB\u4EFD\uFF1B\u96F6\u5F15\u7528\u4E0D\u662F\u517C\u5BB9\u4EFB\u610F\u7C7B\u578B\u3002",
        storage_owner: "\u79DF\u6237\u4E1A\u52A1\u5206\u7247PostgreSQL",
        physical_scope: "tenant_shard",
        routing_unit: "tenant_id\uFF1B\u79DF\u6237\u5168\u57DF\u540C\u4E00\u4E1A\u52A1\u5206\u7247",
        partition: null,
        partition_status: "\u666E\u901A\u5168\u65F6\u95F4\u5BF9\u8C61\uFF1Bcreated_at\u7559\u5B58/\u6392\u5E8F\u7528\u9014\u5DF2\u660E\u786E\uFF1B\u672A\u6765\u5206\u533A\u987B\u540C\u65F6\u8EAB\u4EFD\u951A/\u5168\u5F15\u7528\u8BBE\u8BA1",
        deletion_policy: "\u4E1A\u52A1\u6709\u6548\u7248/\u5F15\u7528/\u9632\u91CD\u8EAB\u4EFD\u4FDD\u7559\uFF1B\u4EC5\u6709\u754C\u6295\u5F71\u5B57\u8282\u53EF\u6E05\uFF0C\u6B63\u5F0F\u4E0E\u53D7\u9650\u7B7E\u6536\u4E0D\u968F\u7F13\u5B58\u6E05\u7406",
        mutation_policy: "135\u6B63\u5F0F\u767B\u8BB0\u540E\u672C\u884C\u6B63\u6587\u3001\u5173\u7CFB\u8EAB\u4EFD/\u539F\u503C\u56FA\u5B9A\uFF1B\u4FEE\u6539\u8FFD\u52A0\u65B0\u4FEE\u8BA2/\u539F\u53CD\u5411/\u65B0\u4E8B\u5B9E\uFF0C\u7531\u6240\u5C5E\u7236\u6E90\u548C\u5B9E\u9645\u989D\u5EA6\u4E8B\u52A1\u4FDD\u62A4\uFF0C\u4E0D\u7269\u7406\u8986\u5199\u5386\u53F2\u3002",
        foreign_keys: [
          {
            columns: [
              "tenant_id"
            ],
            target: "tenant",
            target_columns: [
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "created_by"
            ],
            target: "user_account",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "draft_revision_id"
            ],
            target: "domain_draft_revision",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "subject_id"
            ],
            target: "business_subject",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "draft_revision_id",
              "draft_line_id"
            ],
            target: "domain_draft_line",
            target_columns: [
              "tenant_id",
              "draft_revision_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: true,
            initially_deferred: true
          },
          {
            columns: [
              "tenant_id",
              "subject_id",
              "target_kind"
            ],
            target: "business_subject",
            target_columns: [
              "tenant_id",
              "id",
              "subject_kind"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "target_kind",
              "reference_mode"
            ],
            target: "draft_reference_kind_mode",
            target_columns: [
              "tenant_id",
              "subject_kind",
              "reference_mode"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "content_schema_revision_id"
            ],
            target: "contract_schema_revision",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          }
        ]
      }
    },
    draft_dependency_snapshot: {
      pointer: "/tables/280",
      definition: {
        name: "draft_dependency_snapshot",
        domain: "U21\u5171\u6027\u5408\u540C\u4E0E\u8349\u7A3F\u8BFB\u53D6",
        title: "\u63D0\u4EA4\u4F9D\u8D56\u51BB\u7ED3",
        grain: "\u4E00\u4E2A\u4E0D\u53EF\u53D8\u8349\u7A3F\u7248\u4E00\u6B21\u6765\u6E90/\u6743\u8D23\u51BB\u7ED3",
        columns: [
          {
            name: "id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u5168\u65F6\u95F4\u7A33\u5B9A\u8EAB\u4EFD",
            ref: ""
          },
          {
            name: "tenant_id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u53EF\u4FE1\u672C\u5730\u79DF\u6237",
            ref: "tenant"
          },
          {
            name: "created_at",
            type: "timestamptz",
            nullable: false,
            default_sql: "CURRENT_TIMESTAMP",
            description: "\u670D\u52A1\u5668\u521D\u6B21\u767B\u8BB0\u65F6\u95F4\uFF0C\u4E0D\u662F\u4E1A\u52A1\u65E5",
            ref: ""
          },
          {
            name: "created_by",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u53EF\u4FE1\u6267\u884C\u8005\u6216\u5177\u540D\u670D\u52A1\u8EAB\u4EFD",
            ref: "user_account"
          },
          {
            name: "draft_revision_id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u51BB\u7ED3\u6B63\u6587\u7248",
            ref: "domain_draft_revision"
          },
          {
            name: "schema_manifest_digest",
            type: "varchar(64)",
            nullable: false,
            default_sql: null,
            description: "\u4E25\u683C\u5408\u540C/\u7B97\u6CD5\u51BB\u7ED3\u6458\u8981",
            ref: ""
          },
          {
            name: "scope_digest",
            type: "varchar(64)",
            nullable: false,
            default_sql: null,
            description: "\u6743\u9650\u4E0E\u6279\u51C6\u8303\u56F4",
            ref: ""
          },
          {
            name: "content_digest",
            type: "varchar(64)",
            nullable: false,
            default_sql: null,
            description: "\u8349\u7A3F\u89C4\u8303\u6458\u8981",
            ref: ""
          },
          {
            name: "input_watermark",
            type: "varchar(64)",
            nullable: false,
            default_sql: null,
            description: "\u5168\u90E8\u6765\u6E90\u4E0E\u671F\u95F4\u6C34\u4F4D",
            ref: ""
          },
          {
            name: "status",
            type: "varchar(32)",
            nullable: false,
            default_sql: null,
            description: "valid/stale/revoked",
            ref: ""
          },
          {
            name: "expires_at",
            type: "timestamptz",
            nullable: false,
            default_sql: null,
            description: "\u590D\u6838\u6709\u6548\u671F",
            ref: ""
          },
          {
            name: "lifecycle_version",
            type: "bigint",
            nullable: false,
            default_sql: "1",
            description: "134\u672C\u5BF9\u8C61\u771F\u5B9E\u751F\u547D\u5468\u671F/\u53D7\u63A7\u72B6\u6001CAS\uFF1B\u975E\u8DEF\u7531\u4EE3\u9645/\u6388\u6743\u6355\u83B7epoch\u6216\u7B97\u6CD5\u7B7E\u53D1\u7248",
            ref: ""
          }
        ],
        origin: "U21\u6574\u5408\u5DE5\u4F5C\u7A3F.1",
        primary_key: [
          "id"
        ],
        unique: [
          [
            "tenant_id",
            "id"
          ],
          [
            "tenant_id",
            "draft_revision_id",
            "id"
          ],
          [
            "tenant_id",
            "draft_revision_id",
            "content_digest",
            "scope_digest",
            "schema_manifest_digest",
            "id"
          ]
        ],
        check_constraints: [
          {
            columns: [
              "status"
            ],
            expression: "status IN ('valid','stale','revoked')",
            meaning: "\u53D7\u63A7\u6CE8\u518C\u72B6\u6001\uFF0C\u4E0D\u63A5\u53D7\u81EA\u7531\u503C"
          },
          {
            columns: [
              "schema_manifest_digest"
            ],
            expression: "schema_manifest_digest ~ '^[0-9a-f]{64}$'",
            meaning: "\u56FA\u5B9A\u89C4\u8303sha256\u6458\u8981\uFF0C\u4E0D\u63A5\u6536\u8868\u8FBE\u5F0F"
          },
          {
            columns: [
              "scope_digest"
            ],
            expression: "scope_digest ~ '^[0-9a-f]{64}$'",
            meaning: "\u56FA\u5B9A\u89C4\u8303sha256\u6458\u8981\uFF0C\u4E0D\u63A5\u6536\u8868\u8FBE\u5F0F"
          },
          {
            columns: [
              "content_digest"
            ],
            expression: "content_digest ~ '^[0-9a-f]{64}$'",
            meaning: "\u56FA\u5B9A\u89C4\u8303sha256\u6458\u8981\uFF0C\u4E0D\u63A5\u6536\u8868\u8FBE\u5F0F"
          },
          {
            columns: [
              "input_watermark"
            ],
            expression: "input_watermark ~ '^[0-9a-f]{64}$'",
            meaning: "\u56FA\u5B9A\u89C4\u8303sha256\u6458\u8981\uFF0C\u4E0D\u63A5\u6536\u8868\u8FBE\u5F0F"
          },
          {
            columns: [
              "lifecycle_version"
            ],
            expression: "lifecycle_version>0",
            meaning: "\u771F\u5B9E\u751F\u547D\u5468\u671F\u6B63CAS\uFF0C\u6210\u529F\u72B6\u6001\u53D8\u66F4\u8FDB\u7248\uFF1B\u4E0D\u5192\u65E7\u5386\u53F2\u5F53\u65F6\u7248"
          }
        ],
        indexes: [
          [
            "tenant_id"
          ],
          [
            "tenant_id",
            "created_by"
          ],
          [
            "tenant_id",
            "draft_revision_id"
          ]
        ],
        partial_unique_indexes: [],
        nulls_not_distinct_uniques: [],
        legacy_tables: [],
        record_kind: "\u8FFD\u52A0\u7248\u672C/\u53D7\u63A7\u5173\u7CFB",
        rules: "\u51BB\u7ED3\u975E\u6388\u6743\u6C38\u4E45\u6709\u6548\uFF0C\u6BCF\u6267\u884C\u91CD\u6838\u653F\u7B56/\u6765\u6E90/\u671F\u95F4/route_epoch\uFF1B\u4E0D\u662F105\u53EA\u8BFB\u5FEB\u7167\u3002",
        storage_owner: "\u79DF\u6237\u4E1A\u52A1\u5206\u7247PostgreSQL",
        physical_scope: "tenant_shard",
        routing_unit: "tenant_id\uFF1B\u79DF\u6237\u5168\u57DF\u540C\u4E00\u4E1A\u52A1\u5206\u7247",
        partition: null,
        partition_status: "\u666E\u901A\u5168\u65F6\u95F4\u5BF9\u8C61\uFF1Bcreated_at\u7559\u5B58/\u6392\u5E8F\u7528\u9014\u5DF2\u660E\u786E\uFF1B\u672A\u6765\u5206\u533A\u987B\u540C\u65F6\u8EAB\u4EFD\u951A/\u5168\u5F15\u7528\u8BBE\u8BA1",
        deletion_policy: "\u4E1A\u52A1\u6709\u6548\u7248/\u5F15\u7528/\u9632\u91CD\u8EAB\u4EFD\u4FDD\u7559\uFF1B\u4EC5\u6709\u754C\u6295\u5F71\u5B57\u8282\u53EF\u6E05\uFF0C\u6B63\u5F0F\u4E0E\u53D7\u9650\u7B7E\u6536\u4E0D\u968F\u7F13\u5B58\u6E05\u7406",
        mutation_policy: "\u6B63\u6587\u4E0E\u6765\u6E90\u6458\u8981\u4E0D\u53EF\u8986\u76D6\uFF1B\u4EC5\u53D7\u63A7\u72B6\u6001/\u7248\u672C\u94FE\u4E0E\u5931\u6548\u4E8B\u4EF6\uFF0C\u6B63\u5F0F\u5F15\u7528RESTRICT\uFF1B134\u5DF2\u767B\u8BB0\u53D7\u63A7\u72B6\u6001/\u5141\u8BB8\u8FD0\u884C\u671F\u7ED3\u679C\u5199\u5165\u5FC5\u987B\u540C\u4E8B\u52A1\u6838lifecycle_version\u5E76\u63A8\u8FDB\uFF0C\u56FA\u5B9A\u5185\u5BB9\u4E0D\u56E0\u64A4\u9500\u8986\u76D6\u3002",
        foreign_keys: [
          {
            columns: [
              "tenant_id"
            ],
            target: "tenant",
            target_columns: [
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "created_by"
            ],
            target: "user_account",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "draft_revision_id"
            ],
            target: "domain_draft_revision",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          }
        ]
      }
    },
    draft_dependency_snapshot_item: {
      pointer: "/tables/281",
      definition: {
        name: "draft_dependency_snapshot_item",
        domain: "U21\u5171\u6027\u5408\u540C\u4E0E\u8349\u7A3F\u8BFB\u53D6",
        title: "\u4F9D\u8D56\u5BF9\u8C61\u51BB\u7ED3\u9879",
        grain: "\u4F9D\u8D56\u5FEB\u7167\u4E00\u4E2A\u771F\u5B9E\u4E3B\u4F53",
        columns: [
          {
            name: "id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u5168\u65F6\u95F4\u7A33\u5B9A\u8EAB\u4EFD",
            ref: ""
          },
          {
            name: "tenant_id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u53EF\u4FE1\u672C\u5730\u79DF\u6237",
            ref: "tenant"
          },
          {
            name: "created_at",
            type: "timestamptz",
            nullable: false,
            default_sql: "CURRENT_TIMESTAMP",
            description: "\u670D\u52A1\u5668\u521D\u6B21\u767B\u8BB0\u65F6\u95F4\uFF0C\u4E0D\u662F\u4E1A\u52A1\u65E5",
            ref: ""
          },
          {
            name: "created_by",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u53EF\u4FE1\u6267\u884C\u8005\u6216\u5177\u540D\u670D\u52A1\u8EAB\u4EFD",
            ref: "user_account"
          },
          {
            name: "snapshot_id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u5B8C\u6574\u4F9D\u8D56\u51BB\u7ED3",
            ref: "draft_dependency_snapshot"
          },
          {
            name: "subject_id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u53D7\u63A7\u771F\u5B9E\u4E3B\u4F53",
            ref: "business_subject"
          },
          {
            name: "subject_version",
            type: "bigint",
            nullable: false,
            default_sql: null,
            description: "\u771F\u5B9E\u6765\u6E90\u7248",
            ref: ""
          },
          {
            name: "purpose",
            type: "varchar(128)",
            nullable: false,
            default_sql: null,
            description: "\u989D\u5EA6/\u6743\u8D23/\u6807\u51C6/\u671F\u95F4/\u6765\u6E90",
            ref: ""
          },
          {
            name: "source_digest",
            type: "varchar(64)",
            nullable: false,
            default_sql: null,
            description: "\u9700\u590D\u6838\u7684\u6765\u6E90\u6458\u8981",
            ref: ""
          }
        ],
        origin: "U21\u6574\u5408\u5DE5\u4F5C\u7A3F.1",
        primary_key: [
          "id"
        ],
        unique: [
          [
            "tenant_id",
            "id"
          ],
          [
            "tenant_id",
            "snapshot_id",
            "subject_id",
            "purpose"
          ]
        ],
        check_constraints: [
          {
            columns: [
              "subject_version"
            ],
            expression: "subject_version>0",
            meaning: "\u7248\u672C\u6B63\u6570"
          },
          {
            columns: [
              "source_digest"
            ],
            expression: "source_digest ~ '^[0-9a-f]{64}$'",
            meaning: "\u56FA\u5B9A\u89C4\u8303sha256\u6458\u8981\uFF0C\u4E0D\u63A5\u6536\u8868\u8FBE\u5F0F"
          }
        ],
        indexes: [
          [
            "tenant_id"
          ],
          [
            "tenant_id",
            "created_by"
          ],
          [
            "tenant_id",
            "snapshot_id"
          ],
          [
            "tenant_id",
            "subject_id"
          ]
        ],
        partial_unique_indexes: [],
        nulls_not_distinct_uniques: [],
        legacy_tables: [],
        record_kind: "\u8FFD\u52A0\u7248\u672C/\u53D7\u63A7\u5173\u7CFB",
        rules: "\u6240\u6709\u6765\u6E90\u96C6\u5408\u4E0E\u989D\u5EA6\u95ED\u5305\u7531\u4E13\u7528\u9886\u57DF\u89C4\u8303\uFF0C\u4E0D\u80FD\u53EA\u5217\u51E0\u4E2A\u5BF9\u8C61\u79F0\u5168\u90E8\u4F9D\u8D56\u3002",
        storage_owner: "\u79DF\u6237\u4E1A\u52A1\u5206\u7247PostgreSQL",
        physical_scope: "tenant_shard",
        routing_unit: "tenant_id\uFF1B\u79DF\u6237\u5168\u57DF\u540C\u4E00\u4E1A\u52A1\u5206\u7247",
        partition: null,
        partition_status: "\u666E\u901A\u5168\u65F6\u95F4\u5BF9\u8C61\uFF1Bcreated_at\u7559\u5B58/\u6392\u5E8F\u7528\u9014\u5DF2\u660E\u786E\uFF1B\u672A\u6765\u5206\u533A\u987B\u540C\u65F6\u8EAB\u4EFD\u951A/\u5168\u5F15\u7528\u8BBE\u8BA1",
        deletion_policy: "\u4E1A\u52A1\u6709\u6548\u7248/\u5F15\u7528/\u9632\u91CD\u8EAB\u4EFD\u4FDD\u7559\uFF1B\u4EC5\u6709\u754C\u6295\u5F71\u5B57\u8282\u53EF\u6E05\uFF0C\u6B63\u5F0F\u4E0E\u53D7\u9650\u7B7E\u6536\u4E0D\u968F\u7F13\u5B58\u6E05\u7406",
        mutation_policy: "135\u6B63\u5F0F\u767B\u8BB0\u540E\u672C\u884C\u6B63\u6587\u3001\u5173\u7CFB\u8EAB\u4EFD/\u539F\u503C\u56FA\u5B9A\uFF1B\u4FEE\u6539\u8FFD\u52A0\u65B0\u4FEE\u8BA2/\u539F\u53CD\u5411/\u65B0\u4E8B\u5B9E\uFF0C\u7531\u6240\u5C5E\u7236\u6E90\u548C\u5B9E\u9645\u989D\u5EA6\u4E8B\u52A1\u4FDD\u62A4\uFF0C\u4E0D\u7269\u7406\u8986\u5199\u5386\u53F2\u3002",
        foreign_keys: [
          {
            columns: [
              "tenant_id"
            ],
            target: "tenant",
            target_columns: [
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "created_by"
            ],
            target: "user_account",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "snapshot_id"
            ],
            target: "draft_dependency_snapshot",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "subject_id"
            ],
            target: "business_subject",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          }
        ]
      }
    },
    approval_command_binding: {
      pointer: "/tables/282",
      definition: {
        name: "approval_command_binding",
        domain: "U21\u5171\u6027\u5408\u540C\u4E0E\u8349\u7A3F\u8BFB\u53D6",
        title: "\u6279\u51C6\u52A8\u4F5C\u4E0E\u6B63\u6587\u8303\u56F4",
        grain: "\u4E00\u4E2A\u6279\u51C6\u5B9E\u4F8B\u9650\u5B9A\u4E00\u4E2A\u52A8\u4F5C\u4E0E\u4F9D\u8D56",
        columns: [
          {
            name: "id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u5168\u65F6\u95F4\u7A33\u5B9A\u8EAB\u4EFD",
            ref: ""
          },
          {
            name: "tenant_id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u53EF\u4FE1\u672C\u5730\u79DF\u6237",
            ref: "tenant"
          },
          {
            name: "created_at",
            type: "timestamptz",
            nullable: false,
            default_sql: "CURRENT_TIMESTAMP",
            description: "\u670D\u52A1\u5668\u521D\u6B21\u767B\u8BB0\u65F6\u95F4\uFF0C\u4E0D\u662F\u4E1A\u52A1\u65E5",
            ref: ""
          },
          {
            name: "created_by",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u53EF\u4FE1\u6267\u884C\u8005\u6216\u5177\u540D\u670D\u52A1\u8EAB\u4EFD",
            ref: "user_account"
          },
          {
            name: "approval_id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u65E2\u6709\u6279\u51C6\u5B9E\u4F8B",
            ref: "approval_instance"
          },
          {
            name: "command_revision_id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u5141\u8BB8\u6267\u884C\u5408\u540C",
            ref: "contract_command_revision"
          },
          {
            name: "draft_revision_id",
            type: "uuid",
            nullable: true,
            default_sql: null,
            description: "\u9700\u8981\u6279\u51C6\u7684\u771F\u5B9E\u4E0D\u53EF\u53D8\u8349\u7A3F",
            ref: "domain_draft_revision"
          },
          {
            name: "dependency_snapshot_id",
            type: "uuid",
            nullable: true,
            default_sql: null,
            description: "\u771F\u5B9E\u4F9D\u8D56\u51BB\u7ED3",
            ref: "draft_dependency_snapshot"
          },
          {
            name: "content_digest",
            type: "varchar(64)",
            nullable: false,
            default_sql: null,
            description: "\u83B7\u51C6\u6B63\u6587\u6458\u8981",
            ref: ""
          },
          {
            name: "scope_digest",
            type: "varchar(64)",
            nullable: false,
            default_sql: null,
            description: "\u5BF9\u8C61/\u6570\u91CF/\u7528\u9014\u8303\u56F4",
            ref: ""
          },
          {
            name: "starts_at",
            type: "timestamptz",
            nullable: false,
            default_sql: null,
            description: "\u6279\u51C6\u9002\u7528\u8D77\u70B9",
            ref: ""
          },
          {
            name: "expires_at",
            type: "timestamptz",
            nullable: false,
            default_sql: null,
            description: "\u6279\u51C6\u6548\u671F",
            ref: ""
          },
          {
            name: "state",
            type: "varchar(32)",
            nullable: false,
            default_sql: null,
            description: "active/consumed/revoked/expired",
            ref: ""
          },
          {
            name: "validation_report_id",
            type: "uuid",
            nullable: true,
            default_sql: null,
            description: "\u540C\u8349\u7A3F/\u76EE\u6807/\u4F9D\u8D56\u771F\u5B9E\u62A5\u544A\uFF1B\u5F53\u524D\u901A\u8FC7\u6027\u53CA\u6279\u51C6\u653F\u7B56\u53E6\u6838",
            ref: "draft_validation_report"
          },
          {
            name: "validation_outcome",
            type: "varchar(16)",
            nullable: true,
            default_sql: null,
            description: "\u4EC5passed\u5E38\u91CF\uFF0C\u7EC4\u5408FK\u6392\u9664\u9519\u8BEF\u5F15\u7528failed/incomplete\uFF1B\u5F53\u524D\u4F9D\u8D56\u518D\u6838\u4ECD\u53E6\u505A",
            ref: ""
          },
          {
            name: "lifecycle_version",
            type: "bigint",
            nullable: false,
            default_sql: "1",
            description: "134\u672C\u5BF9\u8C61\u771F\u5B9E\u751F\u547D\u5468\u671F/\u53D7\u63A7\u72B6\u6001CAS\uFF1B\u975E\u8DEF\u7531\u4EE3\u9645/\u6388\u6743\u6355\u83B7epoch\u6216\u7B97\u6CD5\u7B7E\u53D1\u7248",
            ref: ""
          }
        ],
        origin: "U21\u6574\u5408\u5DE5\u4F5C\u7A3F.1",
        primary_key: [
          "id"
        ],
        unique: [
          [
            "tenant_id",
            "id"
          ],
          [
            "tenant_id",
            "approval_id",
            "command_revision_id"
          ],
          [
            "tenant_id",
            "draft_revision_id",
            "id"
          ],
          [
            "tenant_id",
            "draft_revision_id",
            "approval_id",
            "command_revision_id",
            "id"
          ],
          [
            "tenant_id",
            "draft_revision_id",
            "approval_id",
            "command_revision_id",
            "dependency_snapshot_id",
            "validation_report_id",
            "content_digest",
            "scope_digest",
            "id"
          ],
          [
            "tenant_id",
            "id",
            "draft_revision_id",
            "approval_id"
          ],
          [
            "tenant_id",
            "id",
            "draft_revision_id",
            "approval_id",
            "content_digest"
          ],
          [
            "tenant_id",
            "id",
            "draft_revision_id",
            "command_revision_id"
          ],
          [
            "tenant_id",
            "id",
            "command_revision_id"
          ],
          [
            "tenant_id",
            "approval_id",
            "draft_revision_id",
            "command_revision_id",
            "dependency_snapshot_id",
            "validation_report_id",
            "id"
          ],
          [
            "tenant_id",
            "id",
            "approval_id"
          ],
          [
            "tenant_id",
            "id",
            "approval_id",
            "draft_revision_id"
          ],
          [
            "tenant_id",
            "id",
            "approval_id",
            "command_revision_id"
          ]
        ],
        check_constraints: [
          {
            columns: [
              "starts_at",
              "expires_at"
            ],
            expression: "expires_at>starts_at",
            meaning: "\u6709\u9650\u6548\u671F"
          },
          {
            columns: [
              "state"
            ],
            expression: "state IN ('active','consumed','revoked','expired')",
            meaning: "\u53D7\u63A7\u6CE8\u518C\u72B6\u6001\uFF0C\u4E0D\u63A5\u53D7\u81EA\u7531\u503C"
          },
          {
            columns: [
              "content_digest"
            ],
            expression: "content_digest ~ '^[0-9a-f]{64}$'",
            meaning: "\u56FA\u5B9A\u89C4\u8303sha256\u6458\u8981\uFF0C\u4E0D\u63A5\u6536\u8868\u8FBE\u5F0F"
          },
          {
            columns: [
              "scope_digest"
            ],
            expression: "scope_digest ~ '^[0-9a-f]{64}$'",
            meaning: "\u56FA\u5B9A\u89C4\u8303sha256\u6458\u8981\uFF0C\u4E0D\u63A5\u6536\u8868\u8FBE\u5F0F"
          },
          {
            columns: [
              "validation_report_id",
              "validation_outcome"
            ],
            expression: "(validation_report_id IS NULL AND validation_outcome IS NULL) OR (validation_report_id IS NOT NULL AND validation_outcome IS NOT NULL AND validation_outcome='passed')",
            meaning: "\u5F15\u7528\u7684\u771F\u5B9E\u62A5\u544A\u5FC5\u987B\u5386\u53F2passed\uFF0C\u4E0D\u7531\u5BA2\u6237\u7AEF\u81EA\u8BC1"
          },
          {
            columns: [
              "validation_report_id",
              "draft_revision_id",
              "dependency_snapshot_id"
            ],
            expression: "validation_report_id IS NULL OR (draft_revision_id IS NOT NULL AND dependency_snapshot_id IS NOT NULL)",
            meaning: "\u5F15\u7528\u6821\u9A8C\u62A5\u544A\u4E0D\u80FDNULL\u8349\u7A3F/\u4F9D\u8D56\u7ED5\u8FC7\u540C\u7236\u7EC4\u5408FK"
          },
          {
            columns: [
              "lifecycle_version"
            ],
            expression: "lifecycle_version>0",
            meaning: "\u771F\u5B9E\u751F\u547D\u5468\u671F\u6B63CAS\uFF0C\u6210\u529F\u72B6\u6001\u53D8\u66F4\u8FDB\u7248\uFF1B\u4E0D\u5192\u65E7\u5386\u53F2\u5F53\u65F6\u7248"
          }
        ],
        indexes: [
          [
            "tenant_id"
          ],
          [
            "tenant_id",
            "created_by"
          ],
          [
            "tenant_id",
            "approval_id"
          ],
          [
            "tenant_id",
            "command_revision_id"
          ],
          [
            "tenant_id",
            "draft_revision_id"
          ],
          [
            "tenant_id",
            "dependency_snapshot_id"
          ]
        ],
        partial_unique_indexes: [],
        nulls_not_distinct_uniques: [],
        legacy_tables: [],
        record_kind: "\u8FFD\u52A0\u7248\u672C/\u53D7\u63A7\u5173\u7CFB",
        rules: "\u6279\u51C6\u672A\u5FC5\u4E00\u6B21\u6027\uFF1A\u547D\u4EE4\u5B9A\u4E49\u9650\u8303\u56F4\u6D88\u8D39\uFF0C\u7D2F\u8BA1\u4F7F\u7528\u989D\u5EA6\u53E6\u6709\u5B9E\u9645\u5173\u7CFB\uFF1B\u4EE3\u7406\u4E0D\u80FD\u81EA\u6279\u3002",
        storage_owner: "\u79DF\u6237\u4E1A\u52A1\u5206\u7247PostgreSQL",
        physical_scope: "tenant_shard",
        routing_unit: "tenant_id\uFF1B\u79DF\u6237\u5168\u57DF\u540C\u4E00\u4E1A\u52A1\u5206\u7247",
        partition: null,
        partition_status: "\u666E\u901A\u5168\u65F6\u95F4\u5BF9\u8C61\uFF1Bcreated_at\u7559\u5B58/\u6392\u5E8F\u7528\u9014\u5DF2\u660E\u786E\uFF1B\u672A\u6765\u5206\u533A\u987B\u540C\u65F6\u8EAB\u4EFD\u951A/\u5168\u5F15\u7528\u8BBE\u8BA1",
        deletion_policy: "\u4E1A\u52A1\u6709\u6548\u7248/\u5F15\u7528/\u9632\u91CD\u8EAB\u4EFD\u4FDD\u7559\uFF1B\u4EC5\u6709\u754C\u6295\u5F71\u5B57\u8282\u53EF\u6E05\uFF0C\u6B63\u5F0F\u4E0E\u53D7\u9650\u7B7E\u6536\u4E0D\u968F\u7F13\u5B58\u6E05\u7406",
        mutation_policy: "\u6B63\u6587\u4E0E\u6765\u6E90\u6458\u8981\u4E0D\u53EF\u8986\u76D6\uFF1B\u4EC5\u53D7\u63A7\u72B6\u6001/\u7248\u672C\u94FE\u4E0E\u5931\u6548\u4E8B\u4EF6\uFF0C\u6B63\u5F0F\u5F15\u7528RESTRICT\uFF1B134\u5DF2\u767B\u8BB0\u53D7\u63A7\u72B6\u6001/\u5141\u8BB8\u8FD0\u884C\u671F\u7ED3\u679C\u5199\u5165\u5FC5\u987B\u540C\u4E8B\u52A1\u6838lifecycle_version\u5E76\u63A8\u8FDB\uFF0C\u56FA\u5B9A\u5185\u5BB9\u4E0D\u56E0\u64A4\u9500\u8986\u76D6\u3002",
        foreign_keys: [
          {
            columns: [
              "tenant_id"
            ],
            target: "tenant",
            target_columns: [
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "created_by"
            ],
            target: "user_account",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "approval_id"
            ],
            target: "approval_instance",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "command_revision_id"
            ],
            target: "contract_command_revision",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "draft_revision_id"
            ],
            target: "domain_draft_revision",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "dependency_snapshot_id"
            ],
            target: "draft_dependency_snapshot",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "validation_report_id"
            ],
            target: "draft_validation_report",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "draft_revision_id",
              "command_revision_id",
              "dependency_snapshot_id",
              "validation_report_id"
            ],
            target: "draft_validation_report",
            target_columns: [
              "tenant_id",
              "draft_revision_id",
              "command_revision_id",
              "dependency_snapshot_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "validation_outcome",
              "validation_report_id"
            ],
            target: "draft_validation_report",
            target_columns: [
              "tenant_id",
              "outcome",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "draft_revision_id",
              "command_revision_id",
              "dependency_snapshot_id",
              "content_digest",
              "scope_digest",
              "validation_report_id"
            ],
            target: "draft_validation_report",
            target_columns: [
              "tenant_id",
              "draft_revision_id",
              "command_revision_id",
              "dependency_snapshot_id",
              "content_digest",
              "scope_digest",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          }
        ]
      }
    },
    draft_conversion: {
      pointer: "/tables/283",
      definition: {
        name: "draft_conversion",
        domain: "U21\u5171\u6027\u5408\u540C\u4E0E\u8349\u7A3F\u8BFB\u53D6",
        title: "\u8349\u7A3F\u5230\u6B63\u5F0F\u4E8B\u5B9E\u8F6C\u6362",
        grain: "\u4E00\u4E2A\u610F\u56FE\u4E00\u6B21\u6B63\u5F0F\u8F6C\u6362\u9632\u91CD",
        columns: [
          {
            name: "id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u5168\u65F6\u95F4\u7A33\u5B9A\u8EAB\u4EFD",
            ref: ""
          },
          {
            name: "tenant_id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u53EF\u4FE1\u672C\u5730\u79DF\u6237",
            ref: "tenant"
          },
          {
            name: "created_at",
            type: "timestamptz",
            nullable: false,
            default_sql: "CURRENT_TIMESTAMP",
            description: "\u670D\u52A1\u5668\u521D\u6B21\u767B\u8BB0\u65F6\u95F4\uFF0C\u4E0D\u662F\u4E1A\u52A1\u65E5",
            ref: ""
          },
          {
            name: "created_by",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u53EF\u4FE1\u6267\u884C\u8005\u6216\u5177\u540D\u670D\u52A1\u8EAB\u4EFD",
            ref: "user_account"
          },
          {
            name: "draft_id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u5168\u65F6\u95F4\u8349\u7A3F\u8EAB\u4EFD",
            ref: "domain_draft"
          },
          {
            name: "draft_revision_id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u5DF2\u51C6\u7248",
            ref: "domain_draft_revision"
          },
          {
            name: "command_revision_id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u771F\u5B9E\u6B63\u5F0F\u8F6C\u6362\u5408\u540C",
            ref: "contract_command_revision"
          },
          {
            name: "approval_binding_id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u9650\u5B9A\u6279\u51C6",
            ref: "approval_command_binding"
          },
          {
            name: "dependency_snapshot_id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u5B9E\u9645\u590D\u6838\u51BB\u7ED3",
            ref: "draft_dependency_snapshot"
          },
          {
            name: "formal_subject_id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u771F\u5B9E\u6B63\u5F0F\u5934/\u5305\u4E3B\u4F53",
            ref: "business_subject"
          },
          {
            name: "receipt_id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u540C\u4E8B\u52A1\u5B8C\u6210\u56DE\u6267",
            ref: "command_receipt"
          },
          {
            name: "converted_at",
            type: "timestamptz",
            nullable: false,
            default_sql: null,
            description: "\u6B63\u5F0F\u63D0\u4EA4\u65F6\u95F4",
            ref: ""
          },
          {
            name: "validation_report_id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u540C\u8349\u7A3F/\u76EE\u6807/\u4F9D\u8D56\u771F\u5B9E\u62A5\u544A\uFF1B\u5F53\u524D\u901A\u8FC7\u6027\u53CA\u6279\u51C6\u653F\u7B56\u53E6\u6838",
            ref: "draft_validation_report"
          },
          {
            name: "validation_outcome",
            type: "varchar(16)",
            nullable: false,
            default_sql: null,
            description: "\u4EC5passed\u5E38\u91CF\uFF0C\u7EC4\u5408FK\u6392\u9664\u9519\u8BEF\u5F15\u7528failed/incomplete\uFF1B\u5F53\u524D\u4F9D\u8D56\u518D\u6838\u4ECD\u53E6\u505A",
            ref: ""
          },
          {
            name: "materialization_claim_id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u540C\u672C\u6B21\u666E\u901A\u8F6C\u6362\u7684\u6C38\u4E45\u5168\u65F6\u95F4\u6D88\u8D39\u8EAB\u4EFD",
            ref: "draft_materialization_claim"
          }
        ],
        origin: "U21\u6574\u5408\u5DE5\u4F5C\u7A3F.1",
        primary_key: [
          "id"
        ],
        unique: [
          [
            "tenant_id",
            "id"
          ],
          [
            "tenant_id",
            "draft_id"
          ],
          [
            "tenant_id",
            "receipt_id"
          ],
          [
            "tenant_id",
            "id",
            "draft_revision_id"
          ],
          [
            "tenant_id",
            "id",
            "draft_id",
            "draft_revision_id",
            "formal_subject_id",
            "receipt_id"
          ],
          [
            "tenant_id",
            "draft_revision_id",
            "approval_binding_id",
            "command_revision_id",
            "formal_subject_id",
            "id"
          ],
          [
            "tenant_id",
            "draft_revision_id",
            "approval_binding_id",
            "command_revision_id",
            "formal_subject_id",
            "receipt_id",
            "id"
          ],
          [
            "tenant_id",
            "draft_id",
            "draft_revision_id",
            "formal_subject_id",
            "receipt_id",
            "id"
          ],
          [
            "tenant_id",
            "draft_id",
            "draft_revision_id",
            "command_revision_id",
            "approval_binding_id",
            "dependency_snapshot_id",
            "validation_report_id",
            "formal_subject_id",
            "receipt_id",
            "id"
          ],
          [
            "tenant_id",
            "id",
            "draft_id",
            "draft_revision_id",
            "approval_binding_id",
            "formal_subject_id",
            "receipt_id"
          ],
          [
            "tenant_id",
            "id",
            "draft_revision_id",
            "formal_subject_id",
            "approval_binding_id",
            "receipt_id",
            "command_revision_id"
          ],
          [
            "tenant_id",
            "formal_subject_id",
            "draft_revision_id",
            "id"
          ]
        ],
        check_constraints: [
          {
            columns: [
              "validation_report_id",
              "validation_outcome"
            ],
            expression: "validation_outcome='passed' AND validation_report_id IS NOT NULL",
            meaning: "\u5F15\u7528\u7684\u771F\u5B9E\u62A5\u544A\u5FC5\u987B\u5386\u53F2passed\uFF0C\u4E0D\u7531\u5BA2\u6237\u7AEF\u81EA\u8BC1"
          }
        ],
        indexes: [
          [
            "tenant_id"
          ],
          [
            "tenant_id",
            "created_by"
          ],
          [
            "tenant_id",
            "draft_id"
          ],
          [
            "tenant_id",
            "draft_revision_id"
          ],
          [
            "tenant_id",
            "command_revision_id"
          ],
          [
            "tenant_id",
            "approval_binding_id"
          ],
          [
            "tenant_id",
            "dependency_snapshot_id"
          ],
          [
            "tenant_id",
            "formal_subject_id"
          ],
          [
            "tenant_id",
            "receipt_id"
          ],
          [
            "tenant_id",
            "draft_id",
            "draft_revision_id"
          ],
          [
            "tenant_id",
            "draft_revision_id",
            "dependency_snapshot_id"
          ],
          [
            "tenant_id",
            "draft_revision_id",
            "approval_binding_id"
          ],
          [
            "tenant_id",
            "materialization_claim_id"
          ]
        ],
        partial_unique_indexes: [],
        nulls_not_distinct_uniques: [],
        legacy_tables: [],
        record_kind: "\u8FFD\u52A0\u7248\u672C/\u53D7\u63A7\u5173\u7CFB",
        rules: "\u540Cdraft\u5168\u65F6\u95F4\u53EA\u8F6C\u6362\u4E00\u6B21\uFF0C\u5173\u95ED\u53D6\u6D88\u4E0D\u91CA\u653E\u952E\uFF1BFormalSubject\u987B\u5BF9\u5E94\u547D\u4EE4\u76EE\u6807\u771FFK\uFF0Cmulti\u5934\u5DE5\u7A0B\u5305\u6709\u660E\u786E\u6210\u5458\u8868\u4E0B\u4E00\u6279\u8865\u3002 138\u666E\u901A\u8F6C\u6362\u540C\u4E8B\u52A1\u5FC5\u987B\u6709\u7EDF\u4E00\u6C38\u4E45claim\u4E92\u6307\uFF1B\u6574\u5305\u4E0D\u63D2\u56DB\u666E\u901A\u8F6C\u6362\u800C\u7528\u6574\u5305\u6839\u53CA\u56DBclaim\uFF1Btenant/receipt\u552F\u4E00\u4FDD\u7559\u3002",
        storage_owner: "\u79DF\u6237\u4E1A\u52A1\u5206\u7247PostgreSQL",
        physical_scope: "tenant_shard",
        routing_unit: "tenant_id\uFF1B\u79DF\u6237\u5168\u57DF\u540C\u4E00\u4E1A\u52A1\u5206\u7247",
        partition: null,
        partition_status: "\u666E\u901A\u5168\u65F6\u95F4\u5BF9\u8C61\uFF1Bcreated_at\u7559\u5B58/\u6392\u5E8F\u7528\u9014\u5DF2\u660E\u786E\uFF1B\u672A\u6765\u5206\u533A\u987B\u540C\u65F6\u8EAB\u4EFD\u951A/\u5168\u5F15\u7528\u8BBE\u8BA1",
        deletion_policy: "\u4E1A\u52A1\u6709\u6548\u7248/\u5F15\u7528/\u9632\u91CD\u8EAB\u4EFD\u4FDD\u7559\uFF1B\u4EC5\u6709\u754C\u6295\u5F71\u5B57\u8282\u53EF\u6E05\uFF0C\u6B63\u5F0F\u4E0E\u53D7\u9650\u7B7E\u6536\u4E0D\u968F\u7F13\u5B58\u6E05\u7406",
        mutation_policy: "135\u6B63\u5F0F\u767B\u8BB0\u540E\u672C\u884C\u6B63\u6587\u3001\u5173\u7CFB\u8EAB\u4EFD/\u539F\u503C\u56FA\u5B9A\uFF1B\u4FEE\u6539\u8FFD\u52A0\u65B0\u4FEE\u8BA2/\u539F\u53CD\u5411/\u65B0\u4E8B\u5B9E\uFF0C\u7531\u6240\u5C5E\u7236\u6E90\u548C\u5B9E\u9645\u989D\u5EA6\u4E8B\u52A1\u4FDD\u62A4\uFF0C\u4E0D\u7269\u7406\u8986\u5199\u5386\u53F2\u3002",
        foreign_keys: [
          {
            columns: [
              "tenant_id"
            ],
            target: "tenant",
            target_columns: [
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "created_by"
            ],
            target: "user_account",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "draft_id"
            ],
            target: "domain_draft",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "command_revision_id"
            ],
            target: "contract_command_revision",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "formal_subject_id"
            ],
            target: "business_subject",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "receipt_id"
            ],
            target: "command_receipt",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "draft_id",
              "draft_revision_id"
            ],
            target: "domain_draft_revision",
            target_columns: [
              "tenant_id",
              "draft_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: true,
            initially_deferred: true
          },
          {
            columns: [
              "tenant_id",
              "draft_revision_id",
              "dependency_snapshot_id"
            ],
            target: "draft_dependency_snapshot",
            target_columns: [
              "tenant_id",
              "draft_revision_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: true,
            initially_deferred: true
          },
          {
            columns: [
              "tenant_id",
              "draft_revision_id",
              "approval_binding_id"
            ],
            target: "approval_command_binding",
            target_columns: [
              "tenant_id",
              "draft_revision_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: true,
            initially_deferred: true
          },
          {
            columns: [
              "tenant_id",
              "validation_report_id"
            ],
            target: "draft_validation_report",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "draft_revision_id",
              "command_revision_id",
              "dependency_snapshot_id",
              "validation_report_id"
            ],
            target: "draft_validation_report",
            target_columns: [
              "tenant_id",
              "draft_revision_id",
              "command_revision_id",
              "dependency_snapshot_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "validation_outcome",
              "validation_report_id"
            ],
            target: "draft_validation_report",
            target_columns: [
              "tenant_id",
              "outcome",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "id",
              "draft_id",
              "draft_revision_id",
              "formal_subject_id",
              "receipt_id",
              "materialization_claim_id"
            ],
            target: "draft_materialization_claim",
            target_columns: [
              "tenant_id",
              "ordinary_conversion_id",
              "draft_id",
              "draft_revision_id",
              "formal_subject_id",
              "receipt_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: true,
            initially_deferred: true
          }
        ]
      }
    },
    order_commercial_terms_revision: {
      pointer: "/tables/403",
      definition: {
        name: "order_commercial_terms_revision",
        domain: "U21\u8BA2\u5355\u5546\u4E1A\u6761\u6B3E\u4E0E\u62A5\u4EF7\u63A5\u53D7",
        title: "\u8BA2\u5355\u4E0D\u53EF\u53D8\u5546\u4E1A\u6761\u6B3E\u7248",
        grain: "\u4E00\u5B9E\u9645\u8BA2\u5355\u884C\u4E00\u6B21\u5DF2\u51C6\u5546\u4E1A\u6761\u6B3E",
        columns: [
          {
            name: "id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u5168\u65F6\u95F4\u7A33\u5B9A\u8EAB\u4EFD",
            ref: ""
          },
          {
            name: "tenant_id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u53EF\u4FE1\u672C\u5730\u79DF\u6237",
            ref: "tenant"
          },
          {
            name: "created_at",
            type: "timestamptz",
            nullable: false,
            default_sql: "CURRENT_TIMESTAMP",
            description: "\u670D\u52A1\u5668\u521D\u6B21\u767B\u8BB0\u65F6\u95F4\uFF0C\u4E0D\u662F\u4E1A\u52A1\u65E5",
            ref: ""
          },
          {
            name: "created_by",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u53EF\u4FE1\u6267\u884C\u8005\u6216\u5177\u540D\u670D\u52A1\u8EAB\u4EFD",
            ref: "user_account"
          },
          {
            name: "order_line_id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u771F\u5B9E\u8BA2\u5355\u884C",
            ref: "sales_order_line"
          },
          {
            name: "terms_no",
            type: "integer",
            nullable: false,
            default_sql: null,
            description: "\u540C\u884C\u6761\u6B3E\u5E8F\u53F7",
            ref: ""
          },
          {
            name: "previous_terms_id",
            type: "uuid",
            nullable: true,
            default_sql: null,
            description: "\u540C\u884C\u539F\u6761\u6B3E",
            ref: "order_commercial_terms_revision"
          },
          {
            name: "scope_quantity",
            type: "numeric(20,6)",
            nullable: false,
            default_sql: null,
            description: "\u6B63\u5B9E\u9645\u9002\u7528\u6570\u91CF",
            ref: ""
          },
          {
            name: "scope_uom_id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u9002\u7528\u771F\u5B9E\u91CF\u7EB2",
            ref: "uom"
          },
          {
            name: "pricing_mode",
            type: "varchar(16)",
            nullable: false,
            default_sql: null,
            description: "unit/fixed_total",
            ref: ""
          },
          {
            name: "price_basis",
            type: "varchar(24)",
            nullable: false,
            default_sql: null,
            description: "per_uom/piece/weight/length/fixed_total",
            ref: ""
          },
          {
            name: "price_uom_id",
            type: "uuid",
            nullable: true,
            default_sql: null,
            description: "\u771F\u5B9E\u5355\u4F4D\u8BA1\u4EF7\u5355\u4F4D",
            ref: "uom"
          },
          {
            name: "unit_price",
            type: "numeric(20,8)",
            nullable: true,
            default_sql: null,
            description: "\u771F\u5B9E\u516B\u4F4D\u5355\u4F4D\u4EF7",
            ref: ""
          },
          {
            name: "fixed_total_amount",
            type: "numeric(20,4)",
            nullable: true,
            default_sql: null,
            description: "\u771F\u5B9E\u539F\u5E01\u56FA\u5B9A\u603B\u989D",
            ref: ""
          },
          {
            name: "currency_code",
            type: "varchar(3)",
            nullable: false,
            default_sql: null,
            description: "\u771F\u5B9E\u539F\u5E01",
            ref: ""
          },
          {
            name: "tax_basis",
            type: "varchar(16)",
            nullable: false,
            default_sql: null,
            description: "inclusive/exclusive",
            ref: ""
          },
          {
            name: "tax_rate",
            type: "numeric(12,6)",
            nullable: false,
            default_sql: null,
            description: "fraction\u7A0E\u7387",
            ref: ""
          },
          {
            name: "price_policy_revision_id",
            type: "uuid",
            nullable: true,
            default_sql: null,
            description: "\u6570\u91CF\u578B\u771F\u5B9E\u4EF7\u683C\u89C4\u5219",
            ref: "price_rule_revision"
          },
          {
            name: "amount_policy_revision_id",
            type: "uuid",
            nullable: true,
            default_sql: null,
            description: "\u91D1\u989D\u578B\u771F\u5B9E\u89C4\u5219",
            ref: "business_rule_revision"
          },
          {
            name: "rounding_policy_revision_id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u539F\u820D\u5165\u653F\u7B56",
            ref: "business_rule_revision"
          },
          {
            name: "algorithm_revision_id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u6CE8\u518C\u5546\u4E1A\u8BA1\u7B97\u7B97\u6CD5",
            ref: "product_algorithm_revision"
          },
          {
            name: "evidence_revision_id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u5B9E\u9645\u5BA2\u6237\u5546\u4E1A\u4F9D\u636E",
            ref: "document_revision"
          },
          {
            name: "approval_id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u672C\u6761\u6B3E\u5B9E\u9645\u6279\u51C6",
            ref: "approval_instance"
          },
          {
            name: "source_digest",
            type: "varchar(64)",
            nullable: false,
            default_sql: null,
            description: "\u5B8C\u6574\u539F\u5546\u4E1A\u8F93\u5165\u6458\u8981",
            ref: ""
          },
          {
            name: "receipt_id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u771F\u5B9E\u5B8C\u6210\u56DE\u6267",
            ref: "command_receipt"
          }
        ],
        origin: "U21\u6574\u5408\u5DE5\u4F5C\u7A3F.14",
        primary_key: [
          "id"
        ],
        unique: [
          [
            "tenant_id",
            "id"
          ],
          [
            "tenant_id",
            "order_line_id",
            "terms_no"
          ],
          [
            "tenant_id",
            "order_line_id",
            "id"
          ],
          [
            "tenant_id",
            "receipt_id"
          ]
        ],
        check_constraints: [
          {
            columns: [
              "terms_no",
              "scope_quantity"
            ],
            expression: "terms_no>0 AND scope_quantity>0 AND scope_quantity<>'NaN'::numeric",
            meaning: "\u6B63\u6761\u6B3E\u5E8F\u53F7\u5B9E\u9645\u8303\u56F4"
          },
          {
            columns: [
              "tax_basis",
              "tax_rate"
            ],
            expression: "tax_basis IN ('inclusive','exclusive') AND tax_rate BETWEEN 0 AND 1 AND tax_rate<>'NaN'::numeric",
            meaning: "\u771F\u5B9E\u7A0E\u53E3\u5F84"
          },
          {
            columns: [
              "pricing_mode",
              "price_basis",
              "price_uom_id",
              "unit_price",
              "fixed_total_amount",
              "price_policy_revision_id",
              "amount_policy_revision_id"
            ],
            expression: "(pricing_mode='unit' AND price_basis IN ('per_uom','piece','weight','length') AND price_uom_id IS NOT NULL AND unit_price IS NOT NULL AND unit_price>=0 AND unit_price<>'NaN'::numeric AND fixed_total_amount IS NULL AND price_policy_revision_id IS NOT NULL AND amount_policy_revision_id IS NULL) OR (pricing_mode='fixed_total' AND price_basis='fixed_total' AND price_uom_id IS NULL AND unit_price IS NULL AND fixed_total_amount IS NOT NULL AND fixed_total_amount>=0 AND fixed_total_amount<>'NaN'::numeric AND price_policy_revision_id IS NULL AND amount_policy_revision_id IS NOT NULL)",
            meaning: "\u5355\u4F4D\u4EF7\u4E0E\u603B\u989D\u771F\u5206\u652F"
          }
        ],
        indexes: [
          [
            "tenant_id"
          ],
          [
            "tenant_id",
            "created_by"
          ],
          [
            "tenant_id",
            "order_line_id"
          ],
          [
            "tenant_id",
            "previous_terms_id"
          ],
          [
            "tenant_id",
            "scope_uom_id"
          ],
          [
            "tenant_id",
            "price_uom_id"
          ],
          [
            "tenant_id",
            "price_policy_revision_id"
          ],
          [
            "tenant_id",
            "amount_policy_revision_id"
          ],
          [
            "tenant_id",
            "rounding_policy_revision_id"
          ],
          [
            "tenant_id",
            "algorithm_revision_id"
          ],
          [
            "tenant_id",
            "evidence_revision_id"
          ],
          [
            "tenant_id",
            "approval_id"
          ],
          [
            "tenant_id",
            "receipt_id"
          ]
        ],
        partial_unique_indexes: [],
        nulls_not_distinct_uniques: [],
        legacy_tables: [],
        record_kind: "\u8FFD\u52A0\u7248\u672C/\u53D7\u63A7\u5173\u7CFB",
        rules: "\u6B63\u6587\u4EF7\u7A0E\u53CA\u6765\u6E90\u4E0D\u53EF\u8986\u76D6\uFF1B\u540C\u5BA2\u6237\u4E3B\u4F53/\u5E01/\u76EE\u6807\u8BA2\u5355\u8303\u56F4\u771F\u6838\uFF0C\u4E0D\u7B49\u786E\u8BA4\u5DE5\u7A0B\u4FE1\u7528\u3002",
        storage_owner: "\u79DF\u6237\u4E1A\u52A1\u5206\u7247PostgreSQL",
        physical_scope: "tenant_shard",
        routing_unit: "tenant_id\uFF1B\u79DF\u6237\u5168\u57DF\u540C\u4E00\u4E1A\u52A1\u5206\u7247",
        partition: null,
        partition_status: "\u666E\u901A\u5168\u65F6\u95F4\u5BF9\u8C61\uFF1Bcreated_at\u7559\u5B58/\u6392\u5E8F\u7528\u9014\u5DF2\u660E\u786E\uFF1B\u672A\u6765\u5206\u533A\u987B\u540C\u65F6\u8EAB\u4EFD\u951A/\u5168\u5F15\u7528\u8BBE\u8BA1",
        deletion_policy: "\u4E1A\u52A1\u6709\u6548\u7248/\u5F15\u7528/\u9632\u91CD\u8EAB\u4EFD\u4FDD\u7559\uFF1B\u4EC5\u6709\u754C\u6295\u5F71\u5B57\u8282\u53EF\u6E05\uFF0C\u6B63\u5F0F\u4E0E\u53D7\u9650\u7B7E\u6536\u4E0D\u968F\u7F13\u5B58\u6E05\u7406",
        mutation_policy: "135\u6B63\u5F0F\u767B\u8BB0\u540E\u672C\u884C\u6B63\u6587\u3001\u5173\u7CFB\u8EAB\u4EFD/\u539F\u503C\u56FA\u5B9A\uFF1B\u4FEE\u6539\u8FFD\u52A0\u65B0\u4FEE\u8BA2/\u539F\u53CD\u5411/\u65B0\u4E8B\u5B9E\uFF0C\u7531\u6240\u5C5E\u7236\u6E90\u548C\u5B9E\u9645\u989D\u5EA6\u4E8B\u52A1\u4FDD\u62A4\uFF0C\u4E0D\u7269\u7406\u8986\u5199\u5386\u53F2\u3002",
        foreign_keys: [
          {
            columns: [
              "tenant_id"
            ],
            target: "tenant",
            target_columns: [
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "created_by"
            ],
            target: "user_account",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "order_line_id"
            ],
            target: "sales_order_line",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "scope_uom_id"
            ],
            target: "uom",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "price_uom_id"
            ],
            target: "uom",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "price_policy_revision_id"
            ],
            target: "price_rule_revision",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "amount_policy_revision_id"
            ],
            target: "business_rule_revision",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "rounding_policy_revision_id"
            ],
            target: "business_rule_revision",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "algorithm_revision_id"
            ],
            target: "product_algorithm_revision",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "evidence_revision_id"
            ],
            target: "document_revision",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "approval_id"
            ],
            target: "approval_instance",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "receipt_id"
            ],
            target: "command_receipt",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "order_line_id",
              "previous_terms_id"
            ],
            target: "order_commercial_terms_revision",
            target_columns: [
              "tenant_id",
              "order_line_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          }
        ]
      }
    },
    draft_validation_report: {
      pointer: "/tables/501",
      definition: {
        name: "draft_validation_report",
        domain: "U21\u5171\u6027\u5408\u540C\u4E0E\u8349\u7A3F\u8BFB\u53D6",
        title: "\u9886\u57DF\u8349\u7A3F\u4E00\u6B21\u6821\u9A8C\u62A5\u544A",
        grain: "\u4E00\u4E2A\u5DF2\u7ED3\u675F\u4E14\u5386\u53F2\u4E0D\u53EF\u53D8\u7684\u6821\u9A8C",
        columns: [
          {
            name: "id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u5168\u65F6\u95F4\u7A33\u5B9A\u8EAB\u4EFD",
            ref: ""
          },
          {
            name: "tenant_id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u53EF\u4FE1\u672C\u5730\u79DF\u6237",
            ref: "tenant"
          },
          {
            name: "created_at",
            type: "timestamptz",
            nullable: false,
            default_sql: "CURRENT_TIMESTAMP",
            description: "\u670D\u52A1\u5668\u521D\u6B21\u767B\u8BB0\u65F6\u95F4\uFF0C\u4E0D\u662F\u4E1A\u52A1\u65E5",
            ref: ""
          },
          {
            name: "created_by",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u53EF\u4FE1\u6267\u884C\u8005\u6216\u5177\u540D\u670D\u52A1\u8EAB\u4EFD",
            ref: "user_account"
          },
          {
            name: "draft_id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u540C\u771F\u5B9E\u8349\u7A3F",
            ref: "domain_draft"
          },
          {
            name: "draft_revision_id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u540C\u8349\u7A3F\u4E0D\u53EF\u53D8\u4FEE\u8BA2",
            ref: "domain_draft_revision"
          },
          {
            name: "command_revision_id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u5B9E\u9645\u62DF\u6267\u884C\u7684\u6B63\u5F0F\u76EE\u6807\u5408\u540C\u7248\uFF0C\u4E0D\u7B49\u8349\u7A3F\u521B\u5EFA/\u4FEE\u6539\u5408\u540C",
            ref: "contract_command_revision"
          },
          {
            name: "schema_revision_id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u540C\u4FEE\u8BA2\u5185\u5BB9Schema\u7248",
            ref: "contract_schema_revision"
          },
          {
            name: "policy_revision_id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u771F\u5B9E\u6821\u9A8C\u548C\u671F\u9650\u653F\u7B56",
            ref: "business_rule_revision"
          },
          {
            name: "dependency_snapshot_id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u540C\u4FEE\u8BA2/\u5185\u5BB9/\u8303\u56F4\u4F9D\u8D56\u5FEB\u7167",
            ref: "draft_dependency_snapshot"
          },
          {
            name: "content_digest",
            type: "varchar(64)",
            nullable: false,
            default_sql: null,
            description: "\u540C\u5DF2\u8BFB\u8349\u7A3F\u4FEE\u8BA2\u6458\u8981",
            ref: ""
          },
          {
            name: "scope_digest",
            type: "varchar(64)",
            nullable: false,
            default_sql: null,
            description: "\u540C\u53EF\u4FE1\u5F53\u65F6scope",
            ref: ""
          },
          {
            name: "schema_manifest_digest",
            type: "varchar(64)",
            nullable: false,
            default_sql: null,
            description: "\u5F53\u65F6\u5B8C\u6574Schema\u7B7E\u53D1\u6458\u8981",
            ref: ""
          },
          {
            name: "input_digest",
            type: "varchar(64)",
            nullable: false,
            default_sql: null,
            description: "\u5168\u90E8\u771F\u5B9E\u96C6\u5408/\u6210\u5458\u89C4\u8303\u6458\u8981",
            ref: ""
          },
          {
            name: "outcome",
            type: "varchar(16)",
            nullable: false,
            default_sql: null,
            description: "passed/failed/incomplete\uFF1B\u5386\u53F2\u4E0D\u56E0\u540E\u6765stale\u6539\u5199",
            ref: ""
          },
          {
            name: "started_at",
            type: "timestamptz",
            nullable: false,
            default_sql: null,
            description: "\u672C\u6B21\u670D\u52A1\u6821\u9A8C\u771F\u5B9E\u5F00\u59CB",
            ref: ""
          },
          {
            name: "completed_at",
            type: "timestamptz",
            nullable: false,
            default_sql: null,
            description: "\u672C\u6B21\u5DF2\u5B8C\u6210\u65F6\u95F4",
            ref: ""
          },
          {
            name: "expires_at",
            type: "timestamptz",
            nullable: false,
            default_sql: null,
            description: "\u5DF2\u51C6\u6709\u9650\u622A\u6B62",
            ref: ""
          },
          {
            name: "executor_actor_id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u53EF\u4FE1\u670D\u52A1\u6216\u5177\u540D\u6267\u884C\u8005",
            ref: "user_account"
          },
          {
            name: "receipt_id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u539F\u6821\u9A8C\u547D\u4EE4\u56DE\u6267",
            ref: "command_receipt"
          },
          {
            name: "source_command_revision_id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u540C\u8349\u7A3F\u4FEE\u8BA2\u521B\u5EFA/\u4FEE\u6539\u5408\u540C\uFF0C\u548C\u6B63\u5F0F\u76EE\u6807command_revision_id\u4E0D\u540C",
            ref: "contract_command_revision"
          },
          {
            name: "target_schema_revision_id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u6B63\u5F0F\u76EE\u6807\u5B8C\u6574request Schema\uFF0C\u540C\u76EE\u6807\u5408\u540Crequest_schema_id\uFF1B\u4E0D\u662F\u8349\u7A3F\u6B63\u6587Schema",
            ref: "contract_schema_revision"
          }
        ],
        origin: "U21\u6574\u5408\u5DE5\u4F5C\u7A3F.1",
        primary_key: [
          "id"
        ],
        unique: [
          [
            "tenant_id",
            "id"
          ],
          [
            "tenant_id",
            "receipt_id"
          ],
          [
            "tenant_id",
            "command_revision_id",
            "id"
          ],
          [
            "tenant_id",
            "draft_revision_id",
            "command_revision_id",
            "dependency_snapshot_id",
            "id"
          ],
          [
            "tenant_id",
            "outcome",
            "id"
          ],
          [
            "tenant_id",
            "draft_revision_id",
            "command_revision_id",
            "dependency_snapshot_id",
            "content_digest",
            "scope_digest",
            "id"
          ],
          [
            "tenant_id",
            "scope_digest",
            "id"
          ],
          [
            "tenant_id",
            "draft_id",
            "draft_revision_id",
            "command_revision_id",
            "id"
          ],
          [
            "tenant_id",
            "receipt_id",
            "id"
          ]
        ],
        check_constraints: [
          {
            columns: [
              "outcome",
              "started_at",
              "completed_at",
              "expires_at"
            ],
            expression: "outcome IN ('passed','failed','incomplete') AND started_at<=completed_at AND completed_at<expires_at",
            meaning: "\u771F\u5B9E\u6821\u9A8C\u6709\u9650\u65F6\u95F4\uFF0C\u5F53\u524D\u53EF\u7528\u53E6\u6D3E\u751F"
          }
        ],
        indexes: [
          [
            "tenant_id"
          ],
          [
            "tenant_id",
            "created_by"
          ],
          [
            "tenant_id",
            "draft_id"
          ],
          [
            "tenant_id",
            "draft_revision_id"
          ],
          [
            "tenant_id",
            "command_revision_id"
          ],
          [
            "tenant_id",
            "schema_revision_id"
          ],
          [
            "tenant_id",
            "policy_revision_id"
          ],
          [
            "tenant_id",
            "dependency_snapshot_id"
          ],
          [
            "tenant_id",
            "executor_actor_id"
          ],
          [
            "tenant_id",
            "receipt_id"
          ]
        ],
        partial_unique_indexes: [],
        nulls_not_distinct_uniques: [],
        legacy_tables: [],
        record_kind: "\u8FFD\u52A0\u7248\u672C/\u53D7\u63A7\u5173\u7CFB",
        rules: "\u6821\u9A8C\u4E0D\u6B63\u5F0F\u63D0\u4EA4\uFF1Bpassed\u8981\u6C42\u5168\u90E8\u5FC5\u9700\u96C6\u5408\u5B8C\u6574\u65E0blocking\uFF0C\u8DE8\u884C\u670D\u52A1\u518D\u6838\uFF1B\u5F53\u524Dstale\u4E0D\u4FEE\u6539\u5386\u53F2\u7ED3\u679C\u3002",
        storage_owner: "\u79DF\u6237\u4E1A\u52A1\u5206\u7247PostgreSQL",
        physical_scope: "tenant_shard",
        routing_unit: "tenant_id\uFF1B\u79DF\u6237\u5168\u57DF\u540C\u4E00\u4E1A\u52A1\u5206\u7247",
        partition: null,
        partition_status: "\u666E\u901A\u5168\u65F6\u95F4\u5BF9\u8C61\uFF1Bcreated_at\u7559\u5B58/\u6392\u5E8F\u7528\u9014\u5DF2\u660E\u786E\uFF1B\u672A\u6765\u5206\u533A\u987B\u540C\u65F6\u8EAB\u4EFD\u951A/\u5168\u5F15\u7528\u8BBE\u8BA1",
        deletion_policy: "\u4E1A\u52A1\u6709\u6548\u7248/\u5F15\u7528/\u9632\u91CD\u8EAB\u4EFD\u4FDD\u7559\uFF1B\u4EC5\u6709\u754C\u6295\u5F71\u5B57\u8282\u53EF\u6E05\uFF0C\u6B63\u5F0F\u4E0E\u53D7\u9650\u7B7E\u6536\u4E0D\u968F\u7F13\u5B58\u6E05\u7406",
        mutation_policy: "\u6B63\u6587\u4E0E\u6765\u6E90\u6458\u8981\u4E0D\u53EF\u8986\u76D6\uFF1B\u4EC5\u53D7\u63A7\u72B6\u6001/\u7248\u672C\u94FE\u4E0E\u5931\u6548\u4E8B\u4EF6\uFF0C\u6B63\u5F0F\u5F15\u7528RESTRICT",
        foreign_keys: [
          {
            columns: [
              "tenant_id"
            ],
            target: "tenant",
            target_columns: [
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "created_by"
            ],
            target: "user_account",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "draft_id"
            ],
            target: "domain_draft",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "draft_revision_id"
            ],
            target: "domain_draft_revision",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "command_revision_id"
            ],
            target: "contract_command_revision",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "schema_revision_id"
            ],
            target: "contract_schema_revision",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "policy_revision_id"
            ],
            target: "business_rule_revision",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "dependency_snapshot_id"
            ],
            target: "draft_dependency_snapshot",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "executor_actor_id"
            ],
            target: "user_account",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "receipt_id"
            ],
            target: "command_receipt",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "draft_id",
              "source_command_revision_id",
              "schema_revision_id",
              "content_digest",
              "draft_revision_id"
            ],
            target: "domain_draft_revision",
            target_columns: [
              "tenant_id",
              "draft_id",
              "command_revision_id",
              "schema_revision_id",
              "content_digest",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "draft_revision_id",
              "content_digest",
              "scope_digest",
              "schema_manifest_digest",
              "dependency_snapshot_id"
            ],
            target: "draft_dependency_snapshot",
            target_columns: [
              "tenant_id",
              "draft_revision_id",
              "content_digest",
              "scope_digest",
              "schema_manifest_digest",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "source_command_revision_id"
            ],
            target: "contract_command_revision",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "target_schema_revision_id"
            ],
            target: "contract_schema_revision",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "target_schema_revision_id",
              "command_revision_id"
            ],
            target: "contract_command_revision",
            target_columns: [
              "tenant_id",
              "request_schema_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          }
        ]
      }
    },
    draft_materialization_claim: {
      pointer: "/tables/517",
      definition: {
        name: "draft_materialization_claim",
        domain: "U21\u5DE5\u7A0B\u5305\u5B8C\u6574\u6821\u9A8C\u6279\u51C6",
        title: "\u8DE8\u5355\u8349\u7A3F\u548C\u6574\u5305\u6C38\u4E45\u6D88\u8D39\u8EAB\u4EFD",
        grain: "\u4E00\u4E2A\u8349\u7A3F\u5168\u65F6\u95F4\u4E00\u6B21\u6B63\u5F0F\u6D88\u8D39",
        columns: [
          {
            name: "id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u5168\u65F6\u95F4\u7A33\u5B9A\u8EAB\u4EFD",
            ref: ""
          },
          {
            name: "tenant_id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u53EF\u4FE1\u672C\u5730\u79DF\u6237",
            ref: "tenant"
          },
          {
            name: "created_at",
            type: "timestamptz",
            nullable: false,
            default_sql: "CURRENT_TIMESTAMP",
            description: "\u670D\u52A1\u5668\u521D\u6B21\u767B\u8BB0\u65F6\u95F4\uFF0C\u4E0D\u662F\u4E1A\u52A1\u65E5",
            ref: ""
          },
          {
            name: "created_by",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u53EF\u4FE1\u6267\u884C\u8005\u6216\u5177\u540D\u670D\u52A1\u8EAB\u4EFD",
            ref: "user_account"
          },
          {
            name: "draft_id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u666E\u901A\u548C\u6574\u5305\u540C\u4E00\u5168\u65F6\u95F4\u8349\u7A3F\u8EAB\u4EFD",
            ref: "domain_draft"
          },
          {
            name: "draft_revision_id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u5B9E\u9645\u5DF2\u8F6C\u6362\u56FA\u5B9A\u6B63\u6587",
            ref: "domain_draft_revision"
          },
          {
            name: "formal_subject_id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u5B9E\u9645\u89D2\u8272\u6B63\u5F0F\u5BF9\u8C61\uFF0C\u4E0D\u4EC5\u5B57\u7B26\u4E32",
            ref: "business_subject"
          },
          {
            name: "receipt_id",
            type: "uuid",
            nullable: false,
            default_sql: null,
            description: "\u771F\u5B9E\u5B8C\u6210\u56DE\u6267\uFF0C\u6574\u5305\u56DBclaim\u5171\u4EAB",
            ref: "command_receipt"
          },
          {
            name: "converted_at",
            type: "timestamptz",
            nullable: false,
            default_sql: null,
            description: "\u5B9E\u9645\u8F6C\u6362\u65F6\u95F4",
            ref: ""
          },
          {
            name: "conversion_kind",
            type: "varchar(16)",
            nullable: false,
            default_sql: null,
            description: "ordinary/bundle",
            ref: ""
          },
          {
            name: "ordinary_conversion_id",
            type: "uuid",
            nullable: true,
            default_sql: null,
            description: "\u666E\u901A\u771F\u5B9E\u8F6C\u6362",
            ref: "draft_conversion"
          },
          {
            name: "bundle_conversion_id",
            type: "uuid",
            nullable: true,
            default_sql: null,
            description: "\u5B8C\u6574\u5DE5\u7A0B\u6839",
            ref: "engineering_bundle_conversion"
          },
          {
            name: "bundle_revision_id",
            type: "uuid",
            nullable: true,
            default_sql: null,
            description: "\u540C\u5B8C\u6574\u5DE5\u7A0B\u5305",
            ref: "engineering_bundle_revision"
          },
          {
            name: "bundle_member_id",
            type: "uuid",
            nullable: true,
            default_sql: null,
            description: "\u540C\u5305\u5B9E\u9645\u88AB\u6D88\u8D39\u6210\u5458",
            ref: "engineering_bundle_member"
          }
        ],
        origin: "U21\u6574\u5408\u5DE5\u4F5C\u7A3F.36",
        primary_key: [
          "id"
        ],
        unique: [
          [
            "tenant_id",
            "id"
          ],
          [
            "tenant_id",
            "draft_id"
          ],
          [
            "tenant_id",
            "ordinary_conversion_id",
            "draft_id",
            "draft_revision_id",
            "formal_subject_id",
            "receipt_id",
            "id"
          ]
        ],
        check_constraints: [
          {
            columns: [
              "conversion_kind",
              "ordinary_conversion_id",
              "bundle_conversion_id",
              "bundle_revision_id",
              "bundle_member_id"
            ],
            expression: "(conversion_kind='ordinary' AND ordinary_conversion_id IS NOT NULL AND bundle_conversion_id IS NULL AND bundle_revision_id IS NULL AND bundle_member_id IS NULL) OR (conversion_kind='bundle' AND ordinary_conversion_id IS NULL AND bundle_conversion_id IS NOT NULL AND bundle_revision_id IS NOT NULL AND bundle_member_id IS NOT NULL)",
            meaning: "\u5168\u90E8NULL\u5206\u652F\u660E\u786E\uFF0C\u4E0D\u80FDUNKNOWN\u7ED5\u8FC7"
          }
        ],
        indexes: [
          [
            "tenant_id"
          ],
          [
            "tenant_id",
            "created_by"
          ],
          [
            "tenant_id",
            "draft_id"
          ],
          [
            "tenant_id",
            "draft_revision_id"
          ],
          [
            "tenant_id",
            "formal_subject_id"
          ],
          [
            "tenant_id",
            "receipt_id"
          ],
          [
            "tenant_id",
            "ordinary_conversion_id"
          ],
          [
            "tenant_id",
            "bundle_conversion_id"
          ],
          [
            "tenant_id",
            "bundle_revision_id"
          ],
          [
            "tenant_id",
            "bundle_member_id"
          ]
        ],
        partial_unique_indexes: [],
        nulls_not_distinct_uniques: [],
        legacy_tables: [],
        record_kind: "\u8FFD\u52A0\u4E8B\u5B9E",
        rules: "\u4E00draft\u6C38\u4E45\u552F\u4E00\uFF1B\u5173\u95ED\u53D6\u6D88\u4E0D\u91CA\u653E\u8EAB\u4EFD\uFF1B\u540Creceipt\u5141\u8BB8\u56DB\u4E0D\u540C\u6210\u5458\uFF0Crole\u5BF9\u5E94\u5B9E\u9645formal subject\u7531\u9886\u57DF\u5168\u91CF\u6838\u3002",
        storage_owner: "\u79DF\u6237\u4E1A\u52A1\u5206\u7247PostgreSQL",
        physical_scope: "tenant_shard",
        routing_unit: "tenant_id\uFF1B\u79DF\u6237\u5168\u57DF\u540C\u4E00\u4E1A\u52A1\u5206\u7247",
        partition: null,
        partition_status: "\u666E\u901A\u5168\u65F6\u95F4\u5BF9\u8C61\uFF1Bcreated_at\u7559\u5B58/\u6392\u5E8F\u7528\u9014\u5DF2\u660E\u786E\uFF1B\u672A\u6765\u5206\u533A\u987B\u540C\u65F6\u8EAB\u4EFD\u951A/\u5168\u5F15\u7528\u8BBE\u8BA1",
        deletion_policy: "\u4E1A\u52A1\u6709\u6548\u7248/\u5F15\u7528/\u9632\u91CD\u8EAB\u4EFD\u4FDD\u7559\uFF1B\u4EC5\u6709\u754C\u6295\u5F71\u5B57\u8282\u53EF\u6E05\uFF0C\u6B63\u5F0F\u4E0E\u53D7\u9650\u7B7E\u6536\u4E0D\u968F\u7F13\u5B58\u6E05\u7406",
        mutation_policy: "\u6B63\u6587\u4E0E\u6765\u6E90\u6458\u8981\u4E0D\u53EF\u8986\u76D6\uFF1B\u4EC5\u53D7\u63A7\u72B6\u6001/\u7248\u672C\u94FE\u4E0E\u5931\u6548\u4E8B\u4EF6\uFF0C\u6B63\u5F0F\u5F15\u7528RESTRICT",
        foreign_keys: [
          {
            columns: [
              "tenant_id"
            ],
            target: "tenant",
            target_columns: [
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "created_by"
            ],
            target: "user_account",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "draft_id"
            ],
            target: "domain_draft",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "draft_revision_id"
            ],
            target: "domain_draft_revision",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "formal_subject_id"
            ],
            target: "business_subject",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "receipt_id"
            ],
            target: "command_receipt",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "ordinary_conversion_id"
            ],
            target: "draft_conversion",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: true,
            initially_deferred: true
          },
          {
            columns: [
              "tenant_id",
              "bundle_conversion_id"
            ],
            target: "engineering_bundle_conversion",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "bundle_revision_id"
            ],
            target: "engineering_bundle_revision",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "bundle_member_id"
            ],
            target: "engineering_bundle_member",
            target_columns: [
              "tenant_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "draft_id",
              "draft_revision_id"
            ],
            target: "domain_draft_revision",
            target_columns: [
              "tenant_id",
              "draft_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "ordinary_conversion_id",
              "draft_id",
              "draft_revision_id",
              "formal_subject_id",
              "receipt_id"
            ],
            target: "draft_conversion",
            target_columns: [
              "tenant_id",
              "id",
              "draft_id",
              "draft_revision_id",
              "formal_subject_id",
              "receipt_id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: true,
            initially_deferred: true
          },
          {
            columns: [
              "tenant_id",
              "bundle_revision_id",
              "receipt_id",
              "bundle_conversion_id"
            ],
            target: "engineering_bundle_conversion",
            target_columns: [
              "tenant_id",
              "bundle_revision_id",
              "receipt_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          },
          {
            columns: [
              "tenant_id",
              "bundle_revision_id",
              "draft_id",
              "draft_revision_id",
              "bundle_member_id"
            ],
            target: "engineering_bundle_member",
            target_columns: [
              "tenant_id",
              "bundle_revision_id",
              "draft_id",
              "draft_revision_id",
              "id"
            ],
            on_delete: "RESTRICT",
            on_update: "RESTRICT",
            deferrable: false
          }
        ]
      }
    }
  }
};

// docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/Q2/LOCAL订单闭环/根两红修后复测/原字节/docs/产品视觉交互设计/交互原型/src/domains/salesOrders/orderMaterializationSource.js
var obj2 = (x) => x !== null && typeof x === "object" && !Array.isArray(x);
var arr = (x) => Array.isArray(x) ? x : [];
var eq3 = (a, b) => {
  try {
    return canonicalOrder(a) === canonicalOrder(b);
  } catch {
    return false;
  }
};
var sameId = (a, b) => typeof a === "string" && typeof b === "string" && a.toLowerCase() === b.toLowerCase();
var freeze2 = (x) => {
  if (x && typeof x === "object") {
    Object.values(x).forEach(freeze2);
    Object.freeze(x);
  }
  return x;
};
var column = (table, name) => orderMaterializationCatalog_default.tables[table].definition.columns.find((c) => c.name === name);
var lengthLimit = (table, name) => Number(/^varchar\((\d+)\)$/.exec(column(table, name).type)[1]);
var requirements = freeze2([
  { key: "physical_draft", label: "\u540C\u4E00\u7A3F\u5934\u3001\u56FA\u5B9A\u4FEE\u8BA2\u4E0E\u5168\u90E8\u7269\u7406\u884C", reason: "\u5DF2\u8BFB\u7684\u662F\u672C\u5730typed\u539F\u7A3F\uFF1B\u771F\u5B9Edomain_draft/current_revision\u53CA\u5168\u90E8\u884C\u539F\u4EF6\u672A\u4F9B\uFF0C\u7269\u7406\u884C\u6570\u672A\u77E5\u3002" },
  { key: "all_references", label: "\u5168\u90E8\u5F15\u7528\u539F\u884C\u4E0E\u6765\u6E90\u6A21\u5F0F", reason: "\u5DF2\u5217\u5168\u90E8\u6B63\u6587\u5F15\u7528\u8DEF\u5F84\u548C\u672C\u5730\u89C2\u5BDF\uFF1B\u6B63\u5F0Freference\u884C\u3001\u4E09\u6A21\u5F0F\u3001subject/FK\u4E0E\u5F53\u524D\u53D7\u6743\u6765\u6E90\u672A\u4F9B\u3002" },
  { key: "formal_codec", label: "\u5168\u6587\u3001\u884C\u4E0E\u6765\u6E90\u7684\u6B63\u5F0F\u5185\u5BB9\u6458\u8981", reason: "\u672C\u5730\u6B63\u6587SHA\u4E0D\u8986\u76D6\u6B63\u5F0F\u5168\u90E8\u884C/\u6765\u6E90codec\u524D\u50CF\uFF0C\u4E0D\u586B\u7269\u5316contentDigest\u3002" },
  { key: "validation_report", label: "\u672C\u8BA2\u5355\u9886\u57DF\u5B8C\u6574\u6821\u9A8C\u62A5\u544A", reason: "\u9700\u540C\u7A3F/\u4FEE\u8BA2/\u547D\u4EE4/\u653F\u7B56/\u4F9D\u8D56\u53CA\u6709\u6548\u65F6\u70B9\u7684\u5B9E\u9645\u62A5\u544A\uFF0C\u4E0D\u501F\u522B\u65CF\u6216\u672C\u5730\u7ED3\u6784\u8BA1\u6570\u3002" },
  { key: "dependency_snapshot", label: "\u540C\u7A3F\u5B8C\u6574\u51BB\u7ED3\u4F9D\u8D56\u4E0E\u6C34\u4F4D", reason: "\u9700\u5B9E\u9645\u4F9D\u8D56\u5934\u53CA\u5168\u90E8item\u3001scope/schema/content/watermark\u4E0E\u65F6\u6548\uFF0C\u4E0D\u80FD\u4EE5\u5F53\u524D\u5217\u8868\u8865\u3002" },
  { key: "approval_policy", label: "\u672C\u6B21\u51C6\u5165\u653F\u7B56\u53CA\u5B9E\u9645\u8F6C\u6362\u7ED1\u5B9A", reason: "\u5BA2\u6237\u7AEFapprovalRef\u53EF\u7701\uFF1B\u9700\u6838\u5B9E\u9645\u653F\u7B56\u3001\u5C97\u4F4D\u548C\u8F6C\u6362binding\uFF0C\u4E0D\u80FD\u636E\u6B64\u8BA4\u5B9A\u5FC5\u9700\u6216\u514D\u9664\u67D0\u4E00\u4EBA\u5DE5\u6279\u51C6\u3002" },
  { key: "current_guard", label: "\u5F53\u524D\u6765\u6E90\u3001\u8D23\u4EFB\u5C97\u4F4D\u4E0E\u529E\u7406\u6548\u529B", reason: "\u672A\u53D6\u5F97\u5B8C\u6574137/139\u6765\u6E90/guard/\u89D2\u8272\u7ED1\u5B9A\u3001\u671F\u95F4\u4E0E\u5B9E\u9645\u5199\u8005\u8D44\u683C\u3002" },
  { key: "materialization_claim", label: "\u6C38\u4E45\u7269\u5316claim\u53CA\u540C\u4E8B\u52A1\u5168\u90E8\u7ED3\u679C", reason: "\u539F\u7A3F\u987B\u53EA\u7269\u5316\u4E00\u6B21\uFF0C\u5B9E\u9645claim/conversion/order/line/terms/receipt\u5C1A\u672A\u4EA7\u751F\u6216\u4F9B\u8BFB\u3002" }
]);
function localRef(path, value, kind, observed2) {
  const doc = obj2(value), id = doc ? value.id : value, version = doc ? value.expectedVersion : null, meta = obj2(observed2) ? observed2 : null, matched = !!meta && sameId(id, meta.id) && (version === null || version === meta.version);
  return { path, kind, requestForm: doc ? "DocRef" : "id_only", requestedId: id, requestedVersion: version, localMetadataObserved: matched, localObservation: matched ? { id: meta.id, name: meta.name || null, version: typeof meta.version === "string" ? meta.version : null, versionColumn: meta.versionColumn || null, contentDigest: meta.contentDigest || null, enterpriseUploadVerified: meta.enterpriseUploadVerified === true, formalRegistryVerified: meta.formalRegistryVerified === true } : null, physicalReferenceRow: null, registeredReferenceMode: null, formalSourceQualified: false };
}
function analyzeOrderMaterializationInput(body, sources = {}) {
  try {
    canonicalOrder(body);
    canonicalOrder(sources);
  } catch (e) {
    return freeze2({ state: "invalid_json", issues: [e.message], typedLineCount: null, references: [], physicalColumnConflicts: [], canMaterialize: false });
  }
  const errors = orderSchemaErrors(orderDraftContractCatalog_default.identities.create.roles.nativeRequest.schema.properties.payload, body);
  if (errors.length) return freeze2({ state: "invalid_typed_body", issues: errors, typedLineCount: null, references: [], physicalColumnConflicts: [], canMaterialize: false });
  const p = obj2(sources) ? sources : {}, refs = [], cols = [], add = (path, value, kind, meta) => refs.push(localRef(path, value, kind, meta)), find = (xs, id) => arr(xs).find((x) => obj2(x) && sameId(x.id, id));
  for (const [k, kind] of [["legalEntity", "legal_entity"], ["site", "site"], ["customer", "business_partner"]]) add("/" + k, body[k], kind, p[k]);
  add("/draftPolicyRevisionId", body.draftPolicyRevisionId, "draft_policy_revision_not_resolved", p.draftPolicy);
  body.customerEvidenceRevisionIds.forEach((id, i) => add("/customerEvidenceRevisionIds/" + i, id, "document_revision", find(p.customerEvidence, id)));
  const checkLength = (path, value, table, name) => {
    const limit = lengthLimit(table, name), observed2 = [...value].length;
    cols.push({ path, table, column: name, declaredType: column(table, name).type, observedCharacters: observed2, maximumCharacters: limit, knownLengthConflict: observed2 > limit, physicalWriteVerified: false });
  };
  checkLength("/customerOrderNo", body.customerOrderNo, "sales_order", "customer_order_no");
  const linePlans = body.lines.map((l, i) => {
    const root = "/lines/" + i;
    add(root + "/item", l.item, "item", find(p.items, l.item.id));
    if (l.specRevision) add(root + "/specRevision", l.specRevision, "product_spec_revision", p.spec);
    const uom = Object.values(obj2(p.uoms) ? p.uoms : {}).find((x) => obj2(x) && sameId(x.id, l.quantity.uomId));
    add(root + "/quantity/uomId", l.quantity.uomId, "uom", uom);
    if (l.pricingMode === "unit") {
      add(root + "/pricePolicyRevision", l.pricePolicyRevision, "price_rule_revision", p.pricePolicy);
      const priceUom = Object.values(obj2(p.uoms) ? p.uoms : {}).find((x) => obj2(x) && sameId(x.id, l.priceUomId));
      add(root + "/priceUomId", l.priceUomId, "uom", priceUom);
    } else add(root + "/amountPolicyRevisionId", l.amountPolicyRevisionId, "amount_policy_revision_not_resolved", p.amountPolicy);
    checkLength(root + "/clientLineKey", l.clientLineKey, "domain_draft_line", "client_line_key");
    return { index: i + 1, clientLineKey: l.clientLineKey, item: l.item, itemName: find(p.items, l.item.id)?.name || null, quantity: l.quantity, quantityUomName: uom?.name || null, dueOn: l.dueOn, pricingMode: l.pricingMode, priceBasis: l.priceBasis, candidatePrice: l.pricingMode === "unit" ? { unitPrice: l.expectedUnitPrice, priceUomId: l.priceUomId, pricePolicyRevision: l.pricePolicyRevision } : { fixedTotalAmount: l.expectedTotalAmount, amountPolicyRevisionId: l.amountPolicyRevisionId }, taxBasis: l.taxBasis, taxRate: l.taxRate, formalLineId: null, commercialTermsRevisionId: null, legacyPriceBasisMapping: "not_adopted", requiredDerivedTermsSources: ["rounding_policy_revision_id", "algorithm_revision_id", "evidence_revision_id", "approval_id", "source_digest", "receipt_id"], scope: "\u5B9E\u9645\u5DF2\u6536typed\u5019\u9009\u884C\uFF0C\u975E\u7269\u7406\u884C\u6216\u6761\u6B3E\u539F\u4EF6" };
  });
  const docs = arr(p.customerEvidence), original = docs[0]?.content, differences = [];
  if (obj2(original)) {
    for (const k of ["legalEntity", "site", "customer", "customerOrderNo", "orderedOn", "currencyCode"]) if (!eq3(body[k], original[k])) differences.push({ path: "/" + k, candidate: body[k], customerOriginal: original[k], status: "candidate_difference_requires_review" });
    const prior = arr(original.originalRequestedLines);
    body.lines.forEach((l, i) => {
      const old = prior.find((x) => obj2(x) && x.clientLineKey === l.clientLineKey);
      if (!old) {
        differences.push({ path: "/lines/" + i, clientLineKey: l.clientLineKey, status: "candidate_new_line_requires_source_review" });
        return;
      }
      for (const k of /* @__PURE__ */ new Set([...Object.keys(l), ...Object.keys(old)])) if (!eq3(Object.hasOwn(l, k) ? l[k] : null, Object.hasOwn(old, k) ? old[k] : null)) differences.push({ path: "/lines/" + i + "/" + k, clientLineKey: l.clientLineKey, candidate: Object.hasOwn(l, k) ? l[k] : null, customerOriginal: Object.hasOwn(old, k) ? old[k] : null, status: "candidate_difference_requires_review" });
    });
    prior.forEach((l, i) => {
      if (obj2(l) && !body.lines.some((x) => x.clientLineKey === l.clientLineKey)) differences.push({ path: "/customerOriginal/lines/" + i, clientLineKey: l.clientLineKey, customerOriginal: l, status: "original_line_not_in_candidate_requires_review" });
    });
  }
  const uniqueRefs = new Set(refs.map((r) => r.kind + "|" + r.requestedId.toLowerCase() + "|" + (r.requestedVersion || ""))), conflicts = cols.filter((c) => c.knownLengthConflict);
  return freeze2({ state: "local_typed_source_audited", issues: [], typedLineCount: body.lines.length, references: refs, referenceOccurrenceCount: refs.length, uniqueRequestedReferenceCount: uniqueRefs.size, localMetadataMatchedCount: refs.filter((r) => r.localMetadataObserved).length, physicalColumnChecks: cols, physicalColumnConflicts: conflicts, physicalCompatibilityState: conflicts.length ? "known_length_mapping_conflict" : "no_known_length_conflict_not_admission", linePlans, customerOriginalDifferences: differences, customerOriginalComparisonState: obj2(original) ? "local_original_compared" : "original_metadata_unavailable", physicalDraftRevisionId: null, physicalLineCount: null, physicalReferenceCount: null, formalContentDigest: null, formalSourceQualified: false, canMaterialize: false, scope: "\u5168\u90E8\u5DF2\u6536typed\u884C/\u5F15\u7528\u8DEF\u5F84\u4E0E\u6709\u9650\u7269\u7406\u5217\u957F\u5EA6\u6BD4\u8F83\uFF1B\u4E0D\u6267\u884CSQL\u3001\u6B63\u5F0Fcodec\u3001\u6765\u6E90\u6A21\u5F0F\u6216\u7269\u5316" });
}

// docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/Q2/LOCAL订单闭环/根两红修后复测/原字节/docs/产品视觉交互设计/交互原型/src/domains/salesOrders/localOrderSchema.js
var eq4 = (a, b) => JSON.stringify(a) === JSON.stringify(b);
var obj3 = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
function localOrderSchemaErrors(schema, value, path = "$") {
  const e = [], test = (s, v) => localOrderSchemaErrors(s, v, path).length === 0;
  if (schema === false) return [path + ": false schema"];
  if (schema === true) return [];
  const allowed = /* @__PURE__ */ new Set(["$id", "$schema", "title", "description", "type", "const", "enum", "required", "properties", "additionalProperties", "items", "minItems", "maxItems", "minLength", "maxLength", "minimum", "maximum", "pattern", "format", "allOf", "anyOf", "oneOf", "not", "if", "then"]);
  if (Object.keys(schema).some((k) => !allowed.has(k))) return [path + ": unsupported schema vocabulary"];
  if ("const" in schema && !eq4(schema.const, value)) e.push(path + ": const");
  if (schema.enum && !schema.enum.some((v) => eq4(v, value))) e.push(path + ": enum");
  if (schema.type) {
    const t = schema.type, ok = t === "object" ? obj3(value) : t === "array" ? Array.isArray(value) : t === "integer" ? Number.isSafeInteger(value) : t === "null" ? value === null : typeof value === t;
    if (!ok) return [...e, path + ": " + t];
  }
  if (typeof value === "string") {
    const len = [...value].length;
    if (schema.minLength !== void 0 && len < schema.minLength || schema.maxLength !== void 0 && len > schema.maxLength) e.push(path + ": length");
    if (schema.pattern && !new RegExp(schema.pattern, "u").test(value)) e.push(path + ": pattern");
    if (schema.format === "uuid" && !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)) e.push(path + ": uuid");
    if (schema.format === "date" && !isCalendarDate(value) || schema.format === "date-time" && !isOffsetDateTime(value)) e.push(path + ": calendar/time");
  }
  if (typeof value === "number" && schema.minimum !== void 0 && value < schema.minimum) e.push(path + ": minimum");
  if (typeof value === "number" && schema.maximum !== void 0 && value > schema.maximum) e.push(path + ": maximum");
  if (obj3(value)) {
    for (const k of schema.required || []) if (!Object.hasOwn(value, k)) e.push(path + "." + k + ": required");
    for (const [k, v] of Object.entries(value)) {
      if (schema.properties && Object.hasOwn(schema.properties, k)) e.push(...localOrderSchemaErrors(schema.properties[k], v, path + "." + k));
      else if (schema.additionalProperties === false) e.push(path + "." + k + ": additional");
    }
  }
  if (Array.isArray(value)) {
    if (schema.minItems !== void 0 && value.length < schema.minItems || schema.maxItems !== void 0 && value.length > schema.maxItems) e.push(path + ": items count");
    for (let i = 0; i < value.length; i++) {
      if (!Object.hasOwn(value, i)) e.push(path + "[" + i + "]: missing array position");
      else if (schema.items) e.push(...localOrderSchemaErrors(schema.items, value[i], path + "[" + i + "]"));
    }
  }
  if (schema.allOf) for (const s of schema.allOf) e.push(...localOrderSchemaErrors(s, value, path));
  if (schema.anyOf && !schema.anyOf.some((s) => test(s, value))) e.push(path + ": anyOf");
  if (schema.oneOf && schema.oneOf.filter((s) => test(s, value)).length !== 1) e.push(path + ": oneOf");
  if (schema.not && test(schema.not, value)) e.push(path + ": not");
  if (schema.if && test(schema.if, value) && schema.then) e.push(...localOrderSchemaErrors(schema.then, value, path));
  return e;
}

// docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/Q2/LOCAL订单闭环/根两红修后复测/原字节/docs/产品视觉交互设计/交互原型/src/domains/salesOrders/localOrderLifecycleSchemas.json
var localOrderLifecycleSchemas_default = {
  profile: "order.lifecycle.local.1",
  scope: "actual owned local order lifecycle, separate from selected global139/137 schemas",
  basedOn: {
    materialize: {
      unitKey: "UNIT515-ea4bc7e25b3b8781efd53d77",
      actionVariantKey: "AV458-1898595828c43c39a495",
      commandCode: "order.materializeDraft",
      pageId: "SAL-03",
      originalMode: "interactive_main",
      futureMode: "interactive_main",
      newSubmissionAllowed: true,
      designCandidateSelected: true,
      inheritFrom: {
        source: "base515",
        pointer: "/entries/16"
      },
      runtimePermissionIssued: false
    },
    confirm: {
      unitKey: "UNIT515-f9fc04736d6ac43e334e1a91",
      actionVariantKey: "AV458-72788ab2d10242883e82",
      commandCode: "order.confirm",
      pageId: "SAL-03",
      originalMode: "interactive_main",
      futureMode: "interactive_main",
      newSubmissionAllowed: true,
      designCandidateSelected: true,
      inheritFrom: {
        source: "base515",
        pointer: "/entries/17"
      },
      runtimePermissionIssued: false
    },
    readingCatalog: {
      path: "docs/\u4EA7\u54C1\u89C6\u89C9\u4EA4\u4E92\u8BBE\u8BA1/\u6267\u884C/\u4EFB\u52A1\u961F\u5217/Q2/P07.03/\u8BA2\u5355\u7269\u5316\u5B8C\u6574\u6765\u6E90\u63A5\u7EED/orderMaterializationReadingCatalog.json",
      sha256: "24c235b022bde4de323f894ad6cfe2adce63f34950c14a3df149be518ede6332"
    },
    model: {
      path: "docs/dbmodule/\u65B0MES\u6570\u636E\u5E93\u6A21\u578B\u65B9\u6848/\u6A21\u578B\u6574\u5408\u5DE5\u4F5C\u7A3F/\u5BF9\u8C61\u76EE\u5F55\u5546\u54C1161\u8054\u5408\u7CBE\u7B80\u5019\u9009516/model-proposal.json",
      sha256: "46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63"
    }
  },
  schemas: {
    materializeRequest: {
      type: "object",
      additionalProperties: false,
      properties: {
        schemaVersion: {
          const: "order.lifecycle.local.1.command"
        },
        idempotencyKey: {
          type: "string",
          minLength: 1,
          maxLength: 128
        },
        businessDate: {
          type: "string",
          format: "date",
          description: "\u4E3B\u4F53\u7ECF\u8425\u65E5\u5386\u4E1A\u52A1\u65E5\uFF1B\u4E0D\u4F1A\u51B3\u5B9Acreated_at\u5206\u533A"
        },
        reason: {
          type: "string",
          minLength: 1,
          maxLength: 2e3,
          description: "\u539F\u56E0\uFF1B\u5BA1\u6279\u548C\u5BA1\u8BA1\u7528\u9014"
        },
        approvalRef: {
          type: "string",
          format: "uuid",
          description: "\u670D\u52A1\u7AEF\u6838\u9A8C\u7684\u6279\u51C6\u8EAB\u4EFD"
        },
        dependencySnapshotId: {
          type: "string",
          format: "uuid",
          description: "\u8DE8\u5BF9\u8C61\u8BFB\u53D6\u5FEB\u7167\u8EAB\u4EFD"
        },
        payload: {
          type: "object",
          additionalProperties: false,
          properties: {
            draft: {
              type: "object",
              additionalProperties: false,
              properties: {
                id: {
                  type: "string",
                  format: "uuid",
                  description: "\u4E1A\u52A1\u5BF9\u8C61ID"
                },
                expectedVersion: {
                  type: "string",
                  minLength: 1,
                  maxLength: 19,
                  pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                  description: "\u8BFB\u53D6\u65F6\u5BF9\u8C61\u7248\u672C\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                }
              },
              required: [
                "id",
                "expectedVersion"
              ]
            },
            contentDigest: {
              type: "string",
              pattern: "^[0-9a-f]{64}$",
              description: "\u5B8C\u6574\u8349\u7A3F\u6B63\u6587/\u884C/\u6765\u6E90\u6458\u8981"
            },
            dependencySnapshotId: {
              type: "string",
              format: "uuid",
              description: "\u76EE\u6807\u5F15\u7528\u7248\u672C\u548C\u5F71\u54CD\u51BB\u7ED3\u70B9"
            },
            validationReportId: {
              type: "string",
              format: "uuid",
              description: "\u5F53\u524D\u9886\u57DF\u5B8C\u6574\u6821\u9A8C\u62A5\u544A"
            }
          },
          required: [
            "draft",
            "contentDigest",
            "dependencySnapshotId",
            "validationReportId"
          ]
        }
      },
      required: [
        "schemaVersion",
        "idempotencyKey",
        "businessDate",
        "reason",
        "payload"
      ],
      title: "\u5EFA\u7ACB\u5F85\u786E\u8BA4\u6B63\u5F0F\u8BA2\u5355\u8EAB\u4EFD\u8BF7\u6C42",
      $id: "urn:mrpmes:local:order.lifecycle.local.1:materializeRequest",
      $schema: "https://json-schema.org/draft/2020-12/schema"
    },
    materializeResult: {
      type: "object",
      additionalProperties: false,
      properties: {
        orderId: {
          type: "string",
          format: "uuid",
          description: "\u672C\u57DF\u6B63\u5F0F\u8EAB\u4EFD"
        },
        state: {
          const: "draft"
        },
        sourceDraftId: {
          type: "string",
          format: "uuid",
          description: "\u539F\u8349\u7A3F"
        },
        lineMappings: {
          type: "array",
          maxItems: 500,
          items: {
            type: "object",
            additionalProperties: false,
            properties: {
              clientLineKey: {
                type: "string",
                minLength: 1,
                maxLength: 2e3,
                description: "\u539F\u8349\u7A3F\u884C"
              },
              formalLineId: {
                type: "string",
                format: "uuid",
                description: "\u771F\u5B9E\u6B63\u5F0F\u884C"
              },
              version: {
                type: "string",
                minLength: 1,
                maxLength: 19,
                pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                description: "\u6B63\u5F0F\u884C\u7248\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
              }
            },
            required: [
              "clientLineKey",
              "formalLineId",
              "version"
            ]
          }
        },
        hasMore: {
          type: "boolean"
        },
        nextCursor: {
          type: "string",
          minLength: 1,
          maxLength: 2e3,
          description: "\u5B8C\u6574\u6620\u5C04\u51BB\u7ED3\u6E38\u6807"
        },
        commercialTermsMappings: {
          type: "array",
          minItems: 1,
          maxItems: 500,
          items: {
            type: "object",
            additionalProperties: false,
            properties: {
              orderLineId: {
                type: "string",
                format: "uuid"
              },
              termsRevisionId: {
                type: "string",
                format: "uuid"
              },
              termsNo: {
                type: "integer",
                minimum: 1
              }
            },
            required: [
              "orderLineId",
              "termsRevisionId",
              "termsNo"
            ]
          }
        }
      },
      required: [
        "orderId",
        "state",
        "sourceDraftId",
        "lineMappings",
        "hasMore",
        "commercialTermsMappings"
      ],
      allOf: [
        {
          if: {
            properties: {
              hasMore: {
                const: true
              }
            },
            required: [
              "hasMore"
            ]
          },
          then: {
            required: [
              "nextCursor"
            ]
          }
        }
      ],
      $id: "urn:mrpmes:local:order.lifecycle.local.1:materializeResult",
      $schema: "https://json-schema.org/draft/2020-12/schema"
    },
    confirmRequest: {
      type: "object",
      additionalProperties: false,
      properties: {
        schemaVersion: {
          const: "order.lifecycle.local.1.command"
        },
        idempotencyKey: {
          type: "string",
          minLength: 1,
          maxLength: 128
        },
        businessDate: {
          type: "string",
          format: "date",
          description: "\u4E3B\u4F53\u7ECF\u8425\u65E5\u5386\u4E1A\u52A1\u65E5\uFF1B\u4E0D\u4F1A\u51B3\u5B9Acreated_at\u5206\u533A"
        },
        reason: {
          type: "string",
          minLength: 1,
          maxLength: 2e3,
          description: "\u539F\u56E0\uFF1B\u5BA1\u6279\u548C\u5BA1\u8BA1\u7528\u9014"
        },
        approvalRef: {
          type: "string",
          format: "uuid",
          description: "\u670D\u52A1\u7AEF\u6838\u9A8C\u7684\u6279\u51C6\u8EAB\u4EFD"
        },
        dependencySnapshotId: {
          type: "string",
          format: "uuid",
          description: "\u8DE8\u5BF9\u8C61\u8BFB\u53D6\u5FEB\u7167\u8EAB\u4EFD"
        },
        payload: {
          type: "object",
          additionalProperties: false,
          properties: {
            order: {
              type: "object",
              additionalProperties: false,
              properties: {
                id: {
                  type: "string",
                  format: "uuid",
                  description: "\u4E1A\u52A1\u5BF9\u8C61ID"
                },
                expectedVersion: {
                  type: "string",
                  minLength: 1,
                  maxLength: 19,
                  pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                  description: "\u5B9E\u9645\u6B63BIGINT\u4E1A\u52A1CAS\u7684\u5341\u8FDB\u5236\u5B57\u7B26\u4E32\uFF0C\u4E0DJS number\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                }
              },
              required: [
                "id",
                "expectedVersion"
              ]
            },
            lines: {
              type: "array",
              minItems: 1,
              maxItems: 500,
              items: {
                type: "object",
                additionalProperties: false,
                properties: {
                  id: {
                    type: "string",
                    format: "uuid",
                    description: "\u4E1A\u52A1\u5BF9\u8C61ID"
                  },
                  expectedVersion: {
                    type: "string",
                    minLength: 1,
                    maxLength: 19,
                    pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                    description: "\u5B9E\u9645\u6B63BIGINT\u4E1A\u52A1CAS\u7684\u5341\u8FDB\u5236\u5B57\u7B26\u4E32\uFF0C\u4E0DJS number\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                  },
                  commercialTermsRevisionId: {
                    type: "string",
                    format: "uuid"
                  }
                },
                required: [
                  "id",
                  "expectedVersion",
                  "commercialTermsRevisionId"
                ]
              },
              description: "\u9010\u8BA2\u5355\u884C\u7248\u672C"
            },
            engineeringApprovalRef: {
              type: "string",
              format: "uuid",
              description: "\u5DE5\u7A0B\u6761\u4EF6\u786E\u8BA4"
            },
            creditApprovalRef: {
              type: "string",
              format: "uuid",
              description: "\u4FE1\u7528\u8303\u56F4\u786E\u8BA4"
            },
            capacityCommitmentRef: {
              type: "string",
              format: "uuid",
              description: "\u8BA1\u5212\u5BB9\u91CF\u627F\u8BFA"
            },
            commitmentPolicyRevisionId: {
              type: "string",
              format: "uuid",
              description: "\u627F\u8BFA\u653F\u7B56"
            },
            sourceContext: {
              type: "object",
              properties: {
                id: {
                  type: "string",
                  format: "uuid"
                },
                contentSchemaRevisionId: {
                  type: "string",
                  format: "uuid"
                },
                contentDigest: {
                  type: "string",
                  pattern: "^[0-9a-f]{64}$"
                }
              },
              required: [
                "id",
                "contentSchemaRevisionId",
                "contentDigest"
              ],
              additionalProperties: false
            },
            commitmentBatches: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  kind: {
                    const: "new"
                  },
                  clientBatchKey: {
                    type: "string",
                    minLength: 1,
                    maxLength: 128
                  },
                  orderLineId: {
                    type: "string",
                    format: "uuid"
                  },
                  quantity: {
                    type: "object",
                    additionalProperties: false,
                    properties: {
                      value: {
                        type: "string",
                        pattern: "^(?:0|[1-9][0-9]{0,13})(?:\\.[0-9]{1,6})?$",
                        not: {
                          pattern: "^0(?:\\.0+)?$"
                        }
                      },
                      uomId: {
                        type: "string",
                        format: "uuid"
                      }
                    },
                    required: [
                      "value",
                      "uomId"
                    ]
                  },
                  dueOn: {
                    type: "string",
                    format: "date"
                  },
                  evidence: {
                    type: "object",
                    properties: {
                      documentRevisionId: {
                        type: "string",
                        format: "uuid"
                      },
                      contentDigest: {
                        type: "string",
                        pattern: "^[0-9a-f]{64}$"
                      }
                    },
                    required: [
                      "documentRevisionId",
                      "contentDigest"
                    ],
                    additionalProperties: false
                  }
                },
                required: [
                  "kind",
                  "clientBatchKey",
                  "orderLineId",
                  "quantity",
                  "dueOn",
                  "evidence"
                ],
                additionalProperties: false
              },
              minItems: 1,
              maxItems: 5e3
            },
            commitmentPolicyRevision: {
              type: "object",
              properties: {
                id: {
                  type: "string",
                  format: "uuid"
                },
                contentSchemaRevisionId: {
                  type: "string",
                  format: "uuid"
                },
                contentDigest: {
                  type: "string",
                  pattern: "^[0-9a-f]{64}$"
                }
              },
              required: [
                "id",
                "contentSchemaRevisionId",
                "contentDigest"
              ],
              additionalProperties: false
            },
            effectiveAt: {
              type: "string",
              format: "date-time",
              pattern: "(?:Z|[+-][0-9]{2}:[0-9]{2})$"
            }
          },
          required: [
            "order",
            "lines",
            "engineeringApprovalRef",
            "creditApprovalRef",
            "capacityCommitmentRef",
            "commitmentPolicyRevisionId",
            "sourceContext",
            "commitmentBatches",
            "commitmentPolicyRevision",
            "effectiveAt"
          ]
        }
      },
      required: [
        "schemaVersion",
        "idempotencyKey",
        "businessDate",
        "reason",
        "payload",
        "dependencySnapshotId"
      ],
      title: "\u6B63\u5F0F\u786E\u8BA4\u8BA2\u5355\u8BF7\u6C42",
      $id: "urn:mrpmes:local:order.lifecycle.local.1:confirmRequest",
      $schema: "https://json-schema.org/draft/2020-12/schema"
    },
    confirmResult: {
      type: "object",
      additionalProperties: false,
      properties: {
        orderId: {
          type: "string",
          format: "uuid",
          description: "\u786E\u8BA4\u8BA2\u5355"
        },
        confirmedLineIds: {
          type: "array",
          minItems: 1,
          maxItems: 500,
          items: {
            type: "string",
            format: "uuid",
            description: "\u786E\u8BA4\u884C"
          },
          description: "\u786E\u8BA4\u884C"
        },
        customerEligibility: {
          type: "object",
          additionalProperties: false,
          properties: {
            complete: {
              const: true
            },
            eligibility: {
              const: "eligible"
            },
            unitCount: {
              type: "integer",
              minimum: 0,
              maximum: 5e3
            },
            archive: {
              type: "object",
              additionalProperties: false,
              properties: {
                id: {
                  type: "string",
                  format: "uuid"
                },
                schemaRevisionId: {
                  type: "string",
                  format: "uuid"
                },
                sha256: {
                  type: "string",
                  pattern: "^[0-9a-f]{64}$"
                }
              },
              required: [
                "id",
                "schemaRevisionId",
                "sha256"
              ]
            },
            applicationIds: {
              type: "array",
              items: {
                type: "string",
                format: "uuid"
              },
              minItems: 0,
              maxItems: 5e3
            }
          },
          required: [
            "complete",
            "eligibility",
            "unitCount",
            "archive",
            "applicationIds"
          ]
        },
        orderVersion: {
          type: "string",
          minLength: 1,
          maxLength: 19,
          pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
          description: "\u5B9E\u9645\u6B63BIGINT\u4E1A\u52A1CAS\u7684\u5341\u8FDB\u5236\u5B57\u7B26\u4E32\uFF0C\u4E0DJS number\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
        },
        commitmentSeries: {
          type: "array",
          items: {
            type: "object",
            properties: {
              clientBatchKey: {
                type: "string",
                minLength: 1,
                maxLength: 128
              },
              orderLineId: {
                type: "string",
                format: "uuid"
              },
              seriesId: {
                type: "string",
                format: "uuid"
              },
              seriesVersion: {
                type: "string",
                minLength: 1,
                maxLength: 19,
                pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                description: "\u5B9E\u9645\u6B63BIGINT\u4E1A\u52A1CAS\u7684\u5341\u8FDB\u5236\u5B57\u7B26\u4E32\uFF0C\u4E0DJS number\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
              },
              commitmentRevisionId: {
                type: "string",
                format: "uuid"
              },
              quantity: {
                type: "object",
                additionalProperties: false,
                properties: {
                  value: {
                    type: "string",
                    pattern: "^(?:0|[1-9][0-9]{0,13})(?:\\.[0-9]{1,6})?$",
                    not: {
                      pattern: "^0(?:\\.0+)?$"
                    }
                  },
                  uomId: {
                    type: "string",
                    format: "uuid"
                  }
                },
                required: [
                  "value",
                  "uomId"
                ]
              },
              dueOn: {
                type: "string",
                format: "date"
              }
            },
            required: [
              "clientBatchKey",
              "orderLineId",
              "seriesId",
              "seriesVersion",
              "commitmentRevisionId",
              "quantity",
              "dueOn"
            ],
            additionalProperties: false
          },
          minItems: 1,
          maxItems: 5e3
        }
      },
      required: [
        "orderId",
        "confirmedLineIds",
        "customerEligibility",
        "orderVersion",
        "commitmentSeries"
      ],
      $id: "urn:mrpmes:local:order.lifecycle.local.1:confirmResult",
      $schema: "https://json-schema.org/draft/2020-12/schema"
    },
    review: {
      type: "object",
      additionalProperties: false,
      properties: {
        id: {
          type: "string",
          format: "uuid"
        },
        role: {
          type: "string",
          enum: [
            "commercial",
            "engineering",
            "credit",
            "capacity",
            "customer"
          ]
        },
        actorId: {
          type: "string",
          format: "uuid"
        },
        subjectDigest: {
          type: "string",
          pattern: "^[0-9a-f]{64}$"
        },
        outcome: {
          type: "string",
          enum: [
            "approved",
            "rejected"
          ]
        },
        reason: {
          type: "string",
          minLength: 1,
          maxLength: 2e3
        },
        policyId: {
          type: "string",
          format: "uuid"
        },
        evidenceId: {
          type: "string",
          format: "uuid"
        },
        authorityEpoch: {
          type: "integer",
          minimum: 0
        }
      },
      required: [
        "id",
        "role",
        "actorId",
        "subjectDigest",
        "outcome",
        "reason",
        "policyId",
        "evidenceId",
        "authorityEpoch"
      ],
      $id: "urn:mrpmes:local:order.lifecycle.local.1:review",
      $schema: "https://json-schema.org/draft/2020-12/schema"
    },
    policy: {
      type: "object",
      additionalProperties: false,
      properties: {
        id: {
          type: "string",
          format: "uuid"
        },
        version: {
          const: "1"
        },
        profile: {
          const: "order.lifecycle.local.1"
        },
        materializationRoles: {
          type: "array",
          items: {
            const: "commercial"
          },
          minItems: 1,
          maxItems: 1
        },
        confirmationRoles: {
          type: "array",
          items: {
            type: "string",
            enum: [
              "engineering",
              "credit",
              "capacity",
              "customer"
            ]
          },
          minItems: 4,
          maxItems: 4
        },
        requireSeparateExecutor: {
          const: true
        },
        immutableSourceDigest: {
          const: true
        },
        maximumLines: {
          const: 500
        },
        maximumBatches: {
          const: 5e3
        },
        localLineKeyMaximum: {
          const: 2e3
        },
        enterpriseIssued: {
          const: false
        },
        confirmationBusinessDate: {
          type: "string",
          format: "date"
        },
        confirmationOffset: {
          const: "+08:00"
        }
      },
      required: [
        "id",
        "version",
        "profile",
        "materializationRoles",
        "confirmationRoles",
        "requireSeparateExecutor",
        "immutableSourceDigest",
        "maximumLines",
        "maximumBatches",
        "localLineKeyMaximum",
        "enterpriseIssued",
        "confirmationBusinessDate",
        "confirmationOffset"
      ],
      $id: "urn:mrpmes:local:order.lifecycle.local.1:policy",
      $schema: "https://json-schema.org/draft/2020-12/schema"
    },
    report: {
      type: "object",
      additionalProperties: false,
      properties: {
        id: {
          type: "string",
          format: "uuid"
        },
        archiveId: {
          type: "string",
          format: "uuid"
        },
        contentDigest: {
          type: "string",
          pattern: "^[0-9a-f]{64}$"
        },
        policyId: {
          type: "string",
          format: "uuid"
        },
        complete: {
          const: true
        },
        localResult: {
          type: "string",
          enum: [
            "passed",
            "failed"
          ]
        },
        issues: {
          type: "array",
          items: {
            type: "string"
          },
          minItems: 0,
          maxItems: 5e3
        },
        lineCount: {
          type: "integer",
          minimum: 1
        },
        referenceCount: {
          type: "integer",
          minimum: 0
        },
        dependencySnapshotId: {
          type: "string",
          format: "uuid"
        }
      },
      required: [
        "id",
        "archiveId",
        "contentDigest",
        "policyId",
        "complete",
        "localResult",
        "issues",
        "lineCount",
        "referenceCount",
        "dependencySnapshotId"
      ],
      $id: "urn:mrpmes:local:order.lifecycle.local.1:report",
      $schema: "https://json-schema.org/draft/2020-12/schema"
    },
    batchPlan: {
      type: "object",
      additionalProperties: false,
      properties: {
        batches: {
          type: "array",
          items: {
            type: "object",
            additionalProperties: false,
            properties: {
              clientBatchKey: {
                type: "string",
                minLength: 1,
                maxLength: 128
              },
              orderLineId: {
                type: "string",
                format: "uuid"
              },
              quantity: {
                type: "object",
                additionalProperties: false,
                properties: {
                  value: {
                    type: "string",
                    pattern: "^(?:0|[1-9][0-9]{0,13})(?:\\.[0-9]{1,6})?$",
                    not: {
                      pattern: "^0(?:\\.0+)?$"
                    }
                  },
                  uomId: {
                    type: "string",
                    format: "uuid"
                  }
                },
                required: [
                  "value",
                  "uomId"
                ]
              },
              dueOn: {
                type: "string",
                format: "date"
              }
            },
            required: [
              "clientBatchKey",
              "orderLineId",
              "quantity",
              "dueOn"
            ]
          },
          minItems: 1,
          maxItems: 5e3
        }
      },
      required: [
        "batches"
      ],
      $id: "urn:mrpmes:local:order.lifecycle.local.1:batchPlan",
      $schema: "https://json-schema.org/draft/2020-12/schema"
    },
    draftBody: {
      type: "object",
      additionalProperties: false,
      properties: {
        legalEntity: {
          type: "object",
          additionalProperties: false,
          properties: {
            id: {
              type: "string",
              format: "uuid",
              description: "\u4E1A\u52A1\u5BF9\u8C61ID"
            },
            expectedVersion: {
              type: "string",
              minLength: 1,
              maxLength: 19,
              pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
              description: "\u8BFB\u53D6\u65F6\u5BF9\u8C61\u7248\u672C\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
            }
          },
          required: [
            "id",
            "expectedVersion"
          ]
        },
        site: {
          type: "object",
          additionalProperties: false,
          properties: {
            id: {
              type: "string",
              format: "uuid",
              description: "\u4E1A\u52A1\u5BF9\u8C61ID"
            },
            expectedVersion: {
              type: "string",
              minLength: 1,
              maxLength: 19,
              pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
              description: "\u8BFB\u53D6\u65F6\u5BF9\u8C61\u7248\u672C\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
            }
          },
          required: [
            "id",
            "expectedVersion"
          ]
        },
        customer: {
          type: "object",
          additionalProperties: false,
          properties: {
            id: {
              type: "string",
              format: "uuid",
              description: "\u4E1A\u52A1\u5BF9\u8C61ID"
            },
            expectedVersion: {
              type: "string",
              minLength: 1,
              maxLength: 19,
              pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
              description: "\u8BFB\u53D6\u65F6\u5BF9\u8C61\u7248\u672C\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
            }
          },
          required: [
            "id",
            "expectedVersion"
          ]
        },
        customerOrderNo: {
          type: "string",
          minLength: 1,
          maxLength: 2e3,
          description: "\u5BA2\u6237\u6765\u6E90\u53F7"
        },
        orderedOn: {
          type: "string",
          format: "date",
          description: "\u5BA2\u6237\u8BA2\u5355\u65E5\u671F"
        },
        currencyCode: {
          type: "string",
          pattern: "^[A-Z]{3}$",
          description: "\u5DF2\u542F\u7528\u8D27\u5E01\u4EE3\u7801\uFF0C\u4E0D\u6309\u6D4F\u89C8\u5668\u8BED\u8A00\u731C\u5E01\u79CD"
        },
        lines: {
          type: "array",
          minItems: 1,
          maxItems: 500,
          items: {
            type: "object",
            additionalProperties: false,
            properties: {
              clientLineKey: {
                type: "string",
                minLength: 1,
                maxLength: 2e3,
                description: "\u7A33\u5B9A\u8349\u7A3F\u884C\u952E\uFF0C\u91CD\u590D\u62D2\u7EDD"
              },
              item: {
                type: "object",
                additionalProperties: false,
                properties: {
                  id: {
                    type: "string",
                    format: "uuid",
                    description: "\u4E1A\u52A1\u5BF9\u8C61ID"
                  },
                  expectedVersion: {
                    type: "string",
                    minLength: 1,
                    maxLength: 19,
                    pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                    description: "\u8BFB\u53D6\u65F6\u5BF9\u8C61\u7248\u672C\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                  }
                },
                required: [
                  "id",
                  "expectedVersion"
                ]
              },
              specRevision: {
                type: "object",
                additionalProperties: false,
                properties: {
                  id: {
                    type: "string",
                    format: "uuid",
                    description: "\u4E1A\u52A1\u5BF9\u8C61ID"
                  },
                  expectedVersion: {
                    type: "string",
                    minLength: 1,
                    maxLength: 19,
                    pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                    description: "\u8BFB\u53D6\u65F6\u5BF9\u8C61\u7248\u672C\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                  }
                },
                required: [
                  "id",
                  "expectedVersion"
                ]
              },
              quantity: {
                type: "object",
                additionalProperties: false,
                properties: {
                  value: {
                    type: "string",
                    pattern: "^(?:0|[1-9][0-9]{0,13})(?:\\.[0-9]{1,6})?$",
                    not: {
                      pattern: "^0(?:\\.0+)?$"
                    }
                  },
                  uomId: {
                    type: "string",
                    format: "uuid"
                  }
                },
                required: [
                  "value",
                  "uomId"
                ]
              },
              dueOn: {
                type: "string",
                format: "date",
                description: "\u8BE5\u884C\u4EA4\u671F"
              },
              pricePolicyRevision: {
                type: "object",
                additionalProperties: false,
                properties: {
                  id: {
                    type: "string",
                    format: "uuid",
                    description: "\u4E1A\u52A1\u5BF9\u8C61ID"
                  },
                  expectedVersion: {
                    type: "string",
                    minLength: 1,
                    maxLength: 19,
                    pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                    description: "\u8BFB\u53D6\u65F6\u5BF9\u8C61\u7248\u672C\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                  }
                },
                required: [
                  "id",
                  "expectedVersion"
                ]
              },
              expectedUnitPrice: {
                type: "string",
                pattern: "^(?:0|[1-9][0-9]{0,11})(?:\\.[0-9]{1,8})?$",
                description: "\u62A5\u4EF7/\u5546\u4E1A\u6761\u6B3E\u516B\u4F4D\u771F\u5B9E\u5019\u9009\u5355\u4F4D\u4EF7\uFF0C\u4E0D\u9759\u9ED8\u541E\u7B2C\u4E94\u4F4D"
              },
              taxRate: {
                type: "string",
                pattern: "^(?:0(?:\\.[0-9]{1,6})?|1(?:\\.0{1,6})?)$"
              },
              priceBasis: {
                type: "string",
                enum: [
                  "per_uom",
                  "piece",
                  "weight",
                  "length",
                  "fixed_total"
                ],
                description: "\u8BA1\u4EF7\u91CF\u7EF4\u5EA6"
              },
              pricingMode: {
                type: "string",
                enum: [
                  "unit",
                  "fixed_total"
                ]
              },
              priceUomId: {
                type: "string",
                format: "uuid"
              },
              taxBasis: {
                type: "string",
                enum: [
                  "inclusive",
                  "exclusive"
                ]
              },
              expectedTotalAmount: {
                type: "string",
                pattern: "^(?:0|[1-9][0-9]{0,15})(?:\\.[0-9]{1,4})?$"
              },
              amountPolicyRevisionId: {
                type: "string",
                format: "uuid"
              }
            },
            required: [
              "clientLineKey",
              "item",
              "quantity",
              "dueOn",
              "taxRate",
              "priceBasis",
              "pricingMode",
              "taxBasis"
            ],
            oneOf: [
              {
                properties: {
                  pricingMode: {
                    const: "unit"
                  },
                  priceBasis: {
                    enum: [
                      "per_uom",
                      "piece",
                      "weight",
                      "length"
                    ]
                  }
                },
                required: [
                  "expectedUnitPrice",
                  "priceUomId",
                  "pricePolicyRevision"
                ],
                not: {
                  anyOf: [
                    {
                      required: [
                        "expectedTotalAmount"
                      ]
                    },
                    {
                      required: [
                        "amountPolicyRevisionId"
                      ]
                    }
                  ]
                }
              },
              {
                properties: {
                  pricingMode: {
                    const: "fixed_total"
                  },
                  priceBasis: {
                    const: "fixed_total"
                  }
                },
                required: [
                  "expectedTotalAmount",
                  "amountPolicyRevisionId"
                ],
                not: {
                  anyOf: [
                    {
                      required: [
                        "expectedUnitPrice"
                      ]
                    },
                    {
                      required: [
                        "priceUomId"
                      ]
                    },
                    {
                      required: [
                        "pricePolicyRevision"
                      ]
                    }
                  ]
                }
              }
            ]
          },
          description: "\u5B8C\u6574\u8BA2\u5355\u884C"
        },
        customerEvidenceRevisionIds: {
          type: "array",
          minItems: 1,
          maxItems: 500,
          items: {
            type: "string",
            format: "uuid",
            description: "\u53D7\u6743\u4E14\u5DF2\u5B8C\u6210\u4E0A\u4F20\u7684\u6587\u4EF6\u4FEE\u8BA2ID"
          },
          description: "\u8BC1\u636E\u6587\u4EF6\u4FEE\u8BA2\uFF0C\u670D\u52A1\u5668\u67E5\u6458\u8981\u53CA\u8BBF\u95EE\u8303\u56F4"
        },
        draftPolicyRevisionId: {
          type: "string",
          format: "uuid",
          description: "\u672C\u57DF\u8349\u7A3F\u7ED3\u6784\u53CA\u9A8C\u8BC1\u653F\u7B56"
        }
      },
      required: [
        "legalEntity",
        "site",
        "customer",
        "customerOrderNo",
        "orderedOn",
        "currencyCode",
        "lines",
        "customerEvidenceRevisionIds",
        "draftPolicyRevisionId"
      ],
      $id: "urn:mrpmes:local:order.lifecycle.local.1:draftBody",
      $schema: "https://json-schema.org/draft/2020-12/schema"
    },
    archiveLine: {
      type: "object",
      additionalProperties: false,
      properties: {
        id: {
          type: "string",
          format: "uuid"
        },
        draftRevisionId: {
          type: "string",
          format: "uuid"
        },
        index: {
          type: "integer",
          minimum: 1
        },
        clientLineKey: {
          type: "string",
          minLength: 1,
          maxLength: 2e3
        },
        body: {
          type: "object",
          additionalProperties: false,
          properties: {
            clientLineKey: {
              type: "string",
              minLength: 1,
              maxLength: 2e3,
              description: "\u7A33\u5B9A\u8349\u7A3F\u884C\u952E\uFF0C\u91CD\u590D\u62D2\u7EDD"
            },
            item: {
              type: "object",
              additionalProperties: false,
              properties: {
                id: {
                  type: "string",
                  format: "uuid",
                  description: "\u4E1A\u52A1\u5BF9\u8C61ID"
                },
                expectedVersion: {
                  type: "string",
                  minLength: 1,
                  maxLength: 19,
                  pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                  description: "\u8BFB\u53D6\u65F6\u5BF9\u8C61\u7248\u672C\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                }
              },
              required: [
                "id",
                "expectedVersion"
              ]
            },
            specRevision: {
              type: "object",
              additionalProperties: false,
              properties: {
                id: {
                  type: "string",
                  format: "uuid",
                  description: "\u4E1A\u52A1\u5BF9\u8C61ID"
                },
                expectedVersion: {
                  type: "string",
                  minLength: 1,
                  maxLength: 19,
                  pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                  description: "\u8BFB\u53D6\u65F6\u5BF9\u8C61\u7248\u672C\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                }
              },
              required: [
                "id",
                "expectedVersion"
              ]
            },
            quantity: {
              type: "object",
              additionalProperties: false,
              properties: {
                value: {
                  type: "string",
                  pattern: "^(?:0|[1-9][0-9]{0,13})(?:\\.[0-9]{1,6})?$",
                  not: {
                    pattern: "^0(?:\\.0+)?$"
                  }
                },
                uomId: {
                  type: "string",
                  format: "uuid"
                }
              },
              required: [
                "value",
                "uomId"
              ]
            },
            dueOn: {
              type: "string",
              format: "date",
              description: "\u8BE5\u884C\u4EA4\u671F"
            },
            pricePolicyRevision: {
              type: "object",
              additionalProperties: false,
              properties: {
                id: {
                  type: "string",
                  format: "uuid",
                  description: "\u4E1A\u52A1\u5BF9\u8C61ID"
                },
                expectedVersion: {
                  type: "string",
                  minLength: 1,
                  maxLength: 19,
                  pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                  description: "\u8BFB\u53D6\u65F6\u5BF9\u8C61\u7248\u672C\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                }
              },
              required: [
                "id",
                "expectedVersion"
              ]
            },
            expectedUnitPrice: {
              type: "string",
              pattern: "^(?:0|[1-9][0-9]{0,11})(?:\\.[0-9]{1,8})?$",
              description: "\u62A5\u4EF7/\u5546\u4E1A\u6761\u6B3E\u516B\u4F4D\u771F\u5B9E\u5019\u9009\u5355\u4F4D\u4EF7\uFF0C\u4E0D\u9759\u9ED8\u541E\u7B2C\u4E94\u4F4D"
            },
            taxRate: {
              type: "string",
              pattern: "^(?:0(?:\\.[0-9]{1,6})?|1(?:\\.0{1,6})?)$"
            },
            priceBasis: {
              type: "string",
              enum: [
                "per_uom",
                "piece",
                "weight",
                "length",
                "fixed_total"
              ],
              description: "\u8BA1\u4EF7\u91CF\u7EF4\u5EA6"
            },
            pricingMode: {
              type: "string",
              enum: [
                "unit",
                "fixed_total"
              ]
            },
            priceUomId: {
              type: "string",
              format: "uuid"
            },
            taxBasis: {
              type: "string",
              enum: [
                "inclusive",
                "exclusive"
              ]
            },
            expectedTotalAmount: {
              type: "string",
              pattern: "^(?:0|[1-9][0-9]{0,15})(?:\\.[0-9]{1,4})?$"
            },
            amountPolicyRevisionId: {
              type: "string",
              format: "uuid"
            }
          },
          required: [
            "clientLineKey",
            "item",
            "quantity",
            "dueOn",
            "taxRate",
            "priceBasis",
            "pricingMode",
            "taxBasis"
          ],
          oneOf: [
            {
              properties: {
                pricingMode: {
                  const: "unit"
                },
                priceBasis: {
                  enum: [
                    "per_uom",
                    "piece",
                    "weight",
                    "length"
                  ]
                }
              },
              required: [
                "expectedUnitPrice",
                "priceUomId",
                "pricePolicyRevision"
              ],
              not: {
                anyOf: [
                  {
                    required: [
                      "expectedTotalAmount"
                    ]
                  },
                  {
                    required: [
                      "amountPolicyRevisionId"
                    ]
                  }
                ]
              }
            },
            {
              properties: {
                pricingMode: {
                  const: "fixed_total"
                },
                priceBasis: {
                  const: "fixed_total"
                }
              },
              required: [
                "expectedTotalAmount",
                "amountPolicyRevisionId"
              ],
              not: {
                anyOf: [
                  {
                    required: [
                      "expectedUnitPrice"
                    ]
                  },
                  {
                    required: [
                      "priceUomId"
                    ]
                  },
                  {
                    required: [
                      "pricePolicyRevision"
                    ]
                  }
                ]
              }
            }
          ]
        }
      },
      required: [
        "id",
        "draftRevisionId",
        "index",
        "clientLineKey",
        "body"
      ],
      $id: "urn:mrpmes:local:order.lifecycle.local.1:archiveLine",
      $schema: "https://json-schema.org/draft/2020-12/schema"
    },
    registry: {
      type: "object",
      additionalProperties: false,
      properties: {
        id: {
          type: "string",
          format: "uuid"
        },
        profile: {
          const: "order.lifecycle.local.1"
        },
        schemaIds: {
          type: "array",
          items: {
            type: "string",
            format: "uuid"
          },
          minItems: 1,
          maxItems: 64
        },
        catalogDigest: {
          type: "string",
          pattern: "^[0-9a-f]{64}$"
        },
        state: {
          const: "active"
        },
        enterpriseIssued: {
          const: false
        }
      },
      required: [
        "id",
        "profile",
        "schemaIds",
        "catalogDigest",
        "state",
        "enterpriseIssued"
      ],
      $id: "urn:mrpmes:local:order.lifecycle.local.1:registry",
      $schema: "https://json-schema.org/draft/2020-12/schema"
    },
    algorithm: {
      type: "object",
      additionalProperties: false,
      properties: {
        profile: {
          const: "order.lifecycle.local.1"
        },
        operation: {
          type: "string"
        },
        amountDerivation: {
          type: "string"
        },
        unitPriceScale: {
          const: 8
        },
        totalScale: {
          const: 4
        }
      },
      required: [
        "profile",
        "operation",
        "amountDerivation",
        "unitPriceScale",
        "totalScale"
      ],
      $id: "urn:mrpmes:local:order.lifecycle.local.1:algorithm",
      $schema: "https://json-schema.org/draft/2020-12/schema"
    },
    rounding: {
      type: "object",
      additionalProperties: false,
      properties: {
        profile: {
          const: "order.lifecycle.local.1"
        },
        operation: {
          type: "string"
        }
      },
      required: [
        "profile",
        "operation"
      ],
      $id: "urn:mrpmes:local:order.lifecycle.local.1:rounding",
      $schema: "https://json-schema.org/draft/2020-12/schema"
    },
    dependencySnapshot: {
      type: "object",
      additionalProperties: false,
      properties: {
        profile: {
          const: "order.lifecycle.local.1"
        },
        archiveId: {
          type: "string",
          format: "uuid"
        },
        archiveDigest: {
          type: "string",
          pattern: "^[0-9a-f]{64}$"
        },
        registryId: {
          type: "string",
          format: "uuid"
        },
        policyId: {
          type: "string",
          format: "uuid"
        },
        sourceFrame: {
          type: "object"
        },
        allReferenceRows: {
          type: "array",
          items: {
            type: "object"
          },
          minItems: 0,
          maxItems: 5e3
        },
        customerFiles: {
          type: "array",
          items: {
            type: "object"
          },
          minItems: 0,
          maxItems: 5e3
        },
        principals: {
          type: "object"
        },
        complete: {
          const: true
        }
      },
      required: [
        "profile",
        "archiveId",
        "archiveDigest",
        "registryId",
        "policyId",
        "sourceFrame",
        "allReferenceRows",
        "customerFiles",
        "principals",
        "complete"
      ],
      $id: "urn:mrpmes:local:order.lifecycle.local.1:dependencySnapshot",
      $schema: "https://json-schema.org/draft/2020-12/schema"
    },
    reviewEvidence: {
      type: "object",
      additionalProperties: false,
      properties: {
        profile: {
          const: "order.lifecycle.local.1"
        },
        role: {
          type: "string",
          enum: [
            "commercial",
            "engineering",
            "credit",
            "capacity",
            "customer"
          ]
        },
        actorId: {
          type: "string",
          format: "uuid"
        },
        subjectDigest: {
          type: "string",
          pattern: "^[0-9a-f]{64}$"
        },
        outcome: {
          type: "string",
          enum: [
            "approved",
            "rejected"
          ]
        },
        reason: {
          type: "string",
          minLength: 1,
          maxLength: 2e3
        },
        scope: {
          type: "object"
        },
        enterpriseIssued: {
          const: false
        }
      },
      required: [
        "profile",
        "role",
        "actorId",
        "subjectDigest",
        "outcome",
        "reason",
        "scope",
        "enterpriseIssued"
      ],
      $id: "urn:mrpmes:local:order.lifecycle.local.1:reviewEvidence",
      $schema: "https://json-schema.org/draft/2020-12/schema"
    },
    customerArchive: {
      type: "object",
      additionalProperties: false,
      properties: {
        profile: {
          const: "order.lifecycle.local.1"
        },
        complete: {
          const: true
        },
        units: {
          type: "array",
          items: {
            type: "object"
          },
          minItems: 1,
          maxItems: 500
        },
        decision: {
          type: "object"
        },
        sourceContext: {
          type: "object",
          properties: {
            id: {
              type: "string",
              format: "uuid"
            },
            contentSchemaRevisionId: {
              type: "string",
              format: "uuid"
            },
            contentDigest: {
              type: "string",
              pattern: "^[0-9a-f]{64}$"
            }
          },
          required: [
            "id",
            "contentSchemaRevisionId",
            "contentDigest"
          ],
          additionalProperties: false
        },
        effectiveAt: {
          type: "string",
          format: "date-time",
          pattern: "(?:Z|[+-][0-9]{2}:[0-9]{2})$"
        },
        applicationUses: {
          type: "array",
          items: {
            type: "object"
          },
          minItems: 1,
          maxItems: 5e3
        }
      },
      required: [
        "profile",
        "complete",
        "units",
        "decision",
        "sourceContext",
        "effectiveAt",
        "applicationUses"
      ],
      $id: "urn:mrpmes:local:order.lifecycle.local.1:customerArchive",
      $schema: "https://json-schema.org/draft/2020-12/schema"
    },
    commandSnapshot: {
      type: "object",
      additionalProperties: false,
      properties: {
        profile: {
          const: "order.lifecycle.local.1"
        },
        command: {
          type: "string",
          enum: [
            "materialize",
            "confirm"
          ]
        },
        request: {
          type: "object"
        },
        response: {
          type: "object"
        },
        actor: {
          type: "object"
        }
      },
      required: [
        "profile",
        "command",
        "request",
        "response",
        "actor"
      ],
      $id: "urn:mrpmes:local:order.lifecycle.local.1:commandSnapshot",
      $schema: "https://json-schema.org/draft/2020-12/schema"
    },
    confirmContext: {
      $id: "urn:mrpmes:local:order.lifecycle.local.1:confirmContext",
      $schema: "https://json-schema.org/draft/2020-12/schema",
      type: "object",
      additionalProperties: false,
      properties: {
        profile: {
          const: "order.lifecycle.local.1"
        },
        order: {
          type: "object"
        },
        lines: {
          type: "array",
          items: {
            type: "object"
          },
          minItems: 1,
          maxItems: 500
        },
        terms: {
          type: "array",
          items: {
            type: "object"
          },
          minItems: 1,
          maxItems: 500
        },
        plan: {
          type: "object",
          additionalProperties: false,
          properties: {
            batches: {
              type: "array",
              items: {
                type: "object",
                additionalProperties: false,
                properties: {
                  clientBatchKey: {
                    type: "string",
                    minLength: 1,
                    maxLength: 128
                  },
                  orderLineId: {
                    type: "string",
                    format: "uuid"
                  },
                  quantity: {
                    type: "object",
                    additionalProperties: false,
                    properties: {
                      value: {
                        type: "string",
                        pattern: "^(?:0|[1-9][0-9]{0,13})(?:\\.[0-9]{1,6})?$",
                        not: {
                          pattern: "^0(?:\\.0+)?$"
                        }
                      },
                      uomId: {
                        type: "string",
                        format: "uuid"
                      }
                    },
                    required: [
                      "value",
                      "uomId"
                    ]
                  },
                  dueOn: {
                    type: "string",
                    format: "date"
                  }
                },
                required: [
                  "clientBatchKey",
                  "orderLineId",
                  "quantity",
                  "dueOn"
                ]
              },
              minItems: 1,
              maxItems: 5e3
            }
          },
          required: [
            "batches"
          ],
          $id: "urn:mrpmes:local:order.lifecycle.local.1:batchPlan",
          $schema: "https://json-schema.org/draft/2020-12/schema"
        },
        effectiveAt: {
          type: "string",
          format: "date-time",
          pattern: "(?:Z|[+-][0-9]{2}:[0-9]{2})$"
        },
        policyId: {
          type: "string",
          format: "uuid"
        },
        dependencySnapshotId: {
          type: "string",
          format: "uuid"
        },
        reportId: {
          type: "string",
          format: "uuid"
        },
        sourceFrame: {
          type: "object"
        },
        authorityEpoch: {
          type: "integer",
          minimum: 0
        },
        planRevision: {
          type: "integer",
          minimum: 0
        }
      },
      required: [
        "profile",
        "order",
        "lines",
        "terms",
        "plan",
        "effectiveAt",
        "policyId",
        "dependencySnapshotId",
        "reportId",
        "sourceFrame",
        "authorityEpoch",
        "planRevision"
      ]
    },
    archiveReference: {
      type: "object",
      additionalProperties: false,
      properties: {
        id: {
          type: "string",
          format: "uuid"
        },
        draftRevisionId: {
          type: "string",
          format: "uuid"
        },
        path: {
          type: "string"
        },
        kind: {
          type: "string"
        },
        mode: {
          type: "string",
          enum: [
            "local_doc_ref_observation",
            "local_id_observation"
          ]
        },
        requestedId: {
          type: "string",
          format: "uuid"
        },
        requestedVersion: {
          oneOf: [
            {
              type: "string"
            },
            {
              type: "null"
            }
          ]
        },
        observation: {
          type: "object"
        }
      },
      required: [
        "id",
        "draftRevisionId",
        "path",
        "kind",
        "mode",
        "requestedId",
        "requestedVersion",
        "observation"
      ],
      $id: "urn:mrpmes:local:order.lifecycle.local.1:archiveReference",
      $schema: "https://json-schema.org/draft/2020-12/schema"
    },
    archiveFile: {
      type: "object",
      additionalProperties: false,
      properties: {
        id: {
          type: "string",
          format: "uuid"
        },
        contentDigest: {
          type: "string",
          pattern: "^[0-9a-f]{64}$"
        },
        content: {
          type: "object"
        },
        localFileComplete: {
          const: true
        },
        enterpriseUploadVerified: {
          const: false
        }
      },
      required: [
        "id",
        "contentDigest",
        "content",
        "localFileComplete",
        "enterpriseUploadVerified"
      ],
      $id: "urn:mrpmes:local:order.lifecycle.local.1:archiveFile",
      $schema: "https://json-schema.org/draft/2020-12/schema"
    },
    archivePreimage: {
      type: "object",
      additionalProperties: false,
      properties: {
        profile: {
          const: "order.lifecycle.local.1"
        },
        codec: {
          const: "order.lifecycle.local.full-draft.1"
        },
        origin: {
          type: "object",
          additionalProperties: false,
          properties: {
            draftId: {
              type: "string",
              format: "uuid"
            },
            draftVersion: {
              type: "string"
            },
            originalKey: {
              type: "string"
            },
            originReceiptId: {
              type: "string",
              format: "uuid"
            },
            localBodyDigest: {
              type: "string",
              pattern: "^[0-9a-f]{64}$"
            }
          },
          required: [
            "draftId",
            "draftVersion",
            "originalKey",
            "originReceiptId",
            "localBodyDigest"
          ]
        },
        body: {
          type: "object",
          additionalProperties: false,
          properties: {
            legalEntity: {
              type: "object",
              additionalProperties: false,
              properties: {
                id: {
                  type: "string",
                  format: "uuid",
                  description: "\u4E1A\u52A1\u5BF9\u8C61ID"
                },
                expectedVersion: {
                  type: "string",
                  minLength: 1,
                  maxLength: 19,
                  pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                  description: "\u8BFB\u53D6\u65F6\u5BF9\u8C61\u7248\u672C\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                }
              },
              required: [
                "id",
                "expectedVersion"
              ]
            },
            site: {
              type: "object",
              additionalProperties: false,
              properties: {
                id: {
                  type: "string",
                  format: "uuid",
                  description: "\u4E1A\u52A1\u5BF9\u8C61ID"
                },
                expectedVersion: {
                  type: "string",
                  minLength: 1,
                  maxLength: 19,
                  pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                  description: "\u8BFB\u53D6\u65F6\u5BF9\u8C61\u7248\u672C\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                }
              },
              required: [
                "id",
                "expectedVersion"
              ]
            },
            customer: {
              type: "object",
              additionalProperties: false,
              properties: {
                id: {
                  type: "string",
                  format: "uuid",
                  description: "\u4E1A\u52A1\u5BF9\u8C61ID"
                },
                expectedVersion: {
                  type: "string",
                  minLength: 1,
                  maxLength: 19,
                  pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                  description: "\u8BFB\u53D6\u65F6\u5BF9\u8C61\u7248\u672C\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                }
              },
              required: [
                "id",
                "expectedVersion"
              ]
            },
            customerOrderNo: {
              type: "string",
              minLength: 1,
              maxLength: 2e3,
              description: "\u5BA2\u6237\u6765\u6E90\u53F7"
            },
            orderedOn: {
              type: "string",
              format: "date",
              description: "\u5BA2\u6237\u8BA2\u5355\u65E5\u671F"
            },
            currencyCode: {
              type: "string",
              pattern: "^[A-Z]{3}$",
              description: "\u5DF2\u542F\u7528\u8D27\u5E01\u4EE3\u7801\uFF0C\u4E0D\u6309\u6D4F\u89C8\u5668\u8BED\u8A00\u731C\u5E01\u79CD"
            },
            lines: {
              type: "array",
              minItems: 1,
              maxItems: 500,
              items: {
                type: "object",
                additionalProperties: false,
                properties: {
                  clientLineKey: {
                    type: "string",
                    minLength: 1,
                    maxLength: 2e3,
                    description: "\u7A33\u5B9A\u8349\u7A3F\u884C\u952E\uFF0C\u91CD\u590D\u62D2\u7EDD"
                  },
                  item: {
                    type: "object",
                    additionalProperties: false,
                    properties: {
                      id: {
                        type: "string",
                        format: "uuid",
                        description: "\u4E1A\u52A1\u5BF9\u8C61ID"
                      },
                      expectedVersion: {
                        type: "string",
                        minLength: 1,
                        maxLength: 19,
                        pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                        description: "\u8BFB\u53D6\u65F6\u5BF9\u8C61\u7248\u672C\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                      }
                    },
                    required: [
                      "id",
                      "expectedVersion"
                    ]
                  },
                  specRevision: {
                    type: "object",
                    additionalProperties: false,
                    properties: {
                      id: {
                        type: "string",
                        format: "uuid",
                        description: "\u4E1A\u52A1\u5BF9\u8C61ID"
                      },
                      expectedVersion: {
                        type: "string",
                        minLength: 1,
                        maxLength: 19,
                        pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                        description: "\u8BFB\u53D6\u65F6\u5BF9\u8C61\u7248\u672C\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                      }
                    },
                    required: [
                      "id",
                      "expectedVersion"
                    ]
                  },
                  quantity: {
                    type: "object",
                    additionalProperties: false,
                    properties: {
                      value: {
                        type: "string",
                        pattern: "^(?:0|[1-9][0-9]{0,13})(?:\\.[0-9]{1,6})?$",
                        not: {
                          pattern: "^0(?:\\.0+)?$"
                        }
                      },
                      uomId: {
                        type: "string",
                        format: "uuid"
                      }
                    },
                    required: [
                      "value",
                      "uomId"
                    ]
                  },
                  dueOn: {
                    type: "string",
                    format: "date",
                    description: "\u8BE5\u884C\u4EA4\u671F"
                  },
                  pricePolicyRevision: {
                    type: "object",
                    additionalProperties: false,
                    properties: {
                      id: {
                        type: "string",
                        format: "uuid",
                        description: "\u4E1A\u52A1\u5BF9\u8C61ID"
                      },
                      expectedVersion: {
                        type: "string",
                        minLength: 1,
                        maxLength: 19,
                        pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                        description: "\u8BFB\u53D6\u65F6\u5BF9\u8C61\u7248\u672C\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                      }
                    },
                    required: [
                      "id",
                      "expectedVersion"
                    ]
                  },
                  expectedUnitPrice: {
                    type: "string",
                    pattern: "^(?:0|[1-9][0-9]{0,11})(?:\\.[0-9]{1,8})?$",
                    description: "\u62A5\u4EF7/\u5546\u4E1A\u6761\u6B3E\u516B\u4F4D\u771F\u5B9E\u5019\u9009\u5355\u4F4D\u4EF7\uFF0C\u4E0D\u9759\u9ED8\u541E\u7B2C\u4E94\u4F4D"
                  },
                  taxRate: {
                    type: "string",
                    pattern: "^(?:0(?:\\.[0-9]{1,6})?|1(?:\\.0{1,6})?)$"
                  },
                  priceBasis: {
                    type: "string",
                    enum: [
                      "per_uom",
                      "piece",
                      "weight",
                      "length",
                      "fixed_total"
                    ],
                    description: "\u8BA1\u4EF7\u91CF\u7EF4\u5EA6"
                  },
                  pricingMode: {
                    type: "string",
                    enum: [
                      "unit",
                      "fixed_total"
                    ]
                  },
                  priceUomId: {
                    type: "string",
                    format: "uuid"
                  },
                  taxBasis: {
                    type: "string",
                    enum: [
                      "inclusive",
                      "exclusive"
                    ]
                  },
                  expectedTotalAmount: {
                    type: "string",
                    pattern: "^(?:0|[1-9][0-9]{0,15})(?:\\.[0-9]{1,4})?$"
                  },
                  amountPolicyRevisionId: {
                    type: "string",
                    format: "uuid"
                  }
                },
                required: [
                  "clientLineKey",
                  "item",
                  "quantity",
                  "dueOn",
                  "taxRate",
                  "priceBasis",
                  "pricingMode",
                  "taxBasis"
                ],
                oneOf: [
                  {
                    properties: {
                      pricingMode: {
                        const: "unit"
                      },
                      priceBasis: {
                        enum: [
                          "per_uom",
                          "piece",
                          "weight",
                          "length"
                        ]
                      }
                    },
                    required: [
                      "expectedUnitPrice",
                      "priceUomId",
                      "pricePolicyRevision"
                    ],
                    not: {
                      anyOf: [
                        {
                          required: [
                            "expectedTotalAmount"
                          ]
                        },
                        {
                          required: [
                            "amountPolicyRevisionId"
                          ]
                        }
                      ]
                    }
                  },
                  {
                    properties: {
                      pricingMode: {
                        const: "fixed_total"
                      },
                      priceBasis: {
                        const: "fixed_total"
                      }
                    },
                    required: [
                      "expectedTotalAmount",
                      "amountPolicyRevisionId"
                    ],
                    not: {
                      anyOf: [
                        {
                          required: [
                            "expectedUnitPrice"
                          ]
                        },
                        {
                          required: [
                            "priceUomId"
                          ]
                        },
                        {
                          required: [
                            "pricePolicyRevision"
                          ]
                        }
                      ]
                    }
                  }
                ]
              },
              description: "\u5B8C\u6574\u8BA2\u5355\u884C"
            },
            customerEvidenceRevisionIds: {
              type: "array",
              minItems: 1,
              maxItems: 500,
              items: {
                type: "string",
                format: "uuid",
                description: "\u53D7\u6743\u4E14\u5DF2\u5B8C\u6210\u4E0A\u4F20\u7684\u6587\u4EF6\u4FEE\u8BA2ID"
              },
              description: "\u8BC1\u636E\u6587\u4EF6\u4FEE\u8BA2\uFF0C\u670D\u52A1\u5668\u67E5\u6458\u8981\u53CA\u8BBF\u95EE\u8303\u56F4"
            },
            draftPolicyRevisionId: {
              type: "string",
              format: "uuid",
              description: "\u672C\u57DF\u8349\u7A3F\u7ED3\u6784\u53CA\u9A8C\u8BC1\u653F\u7B56"
            }
          },
          required: [
            "legalEntity",
            "site",
            "customer",
            "customerOrderNo",
            "orderedOn",
            "currencyCode",
            "lines",
            "customerEvidenceRevisionIds",
            "draftPolicyRevisionId"
          ],
          $id: "urn:mrpmes:local:order.lifecycle.local.1:draftBody",
          $schema: "https://json-schema.org/draft/2020-12/schema"
        },
        lines: {
          type: "array",
          items: {
            type: "object",
            additionalProperties: false,
            properties: {
              id: {
                type: "string",
                format: "uuid"
              },
              draftRevisionId: {
                type: "string",
                format: "uuid"
              },
              index: {
                type: "integer",
                minimum: 1
              },
              clientLineKey: {
                type: "string",
                minLength: 1,
                maxLength: 2e3
              },
              body: {
                type: "object",
                additionalProperties: false,
                properties: {
                  clientLineKey: {
                    type: "string",
                    minLength: 1,
                    maxLength: 2e3,
                    description: "\u7A33\u5B9A\u8349\u7A3F\u884C\u952E\uFF0C\u91CD\u590D\u62D2\u7EDD"
                  },
                  item: {
                    type: "object",
                    additionalProperties: false,
                    properties: {
                      id: {
                        type: "string",
                        format: "uuid",
                        description: "\u4E1A\u52A1\u5BF9\u8C61ID"
                      },
                      expectedVersion: {
                        type: "string",
                        minLength: 1,
                        maxLength: 19,
                        pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                        description: "\u8BFB\u53D6\u65F6\u5BF9\u8C61\u7248\u672C\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                      }
                    },
                    required: [
                      "id",
                      "expectedVersion"
                    ]
                  },
                  specRevision: {
                    type: "object",
                    additionalProperties: false,
                    properties: {
                      id: {
                        type: "string",
                        format: "uuid",
                        description: "\u4E1A\u52A1\u5BF9\u8C61ID"
                      },
                      expectedVersion: {
                        type: "string",
                        minLength: 1,
                        maxLength: 19,
                        pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                        description: "\u8BFB\u53D6\u65F6\u5BF9\u8C61\u7248\u672C\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                      }
                    },
                    required: [
                      "id",
                      "expectedVersion"
                    ]
                  },
                  quantity: {
                    type: "object",
                    additionalProperties: false,
                    properties: {
                      value: {
                        type: "string",
                        pattern: "^(?:0|[1-9][0-9]{0,13})(?:\\.[0-9]{1,6})?$",
                        not: {
                          pattern: "^0(?:\\.0+)?$"
                        }
                      },
                      uomId: {
                        type: "string",
                        format: "uuid"
                      }
                    },
                    required: [
                      "value",
                      "uomId"
                    ]
                  },
                  dueOn: {
                    type: "string",
                    format: "date",
                    description: "\u8BE5\u884C\u4EA4\u671F"
                  },
                  pricePolicyRevision: {
                    type: "object",
                    additionalProperties: false,
                    properties: {
                      id: {
                        type: "string",
                        format: "uuid",
                        description: "\u4E1A\u52A1\u5BF9\u8C61ID"
                      },
                      expectedVersion: {
                        type: "string",
                        minLength: 1,
                        maxLength: 19,
                        pattern: "^(?:[1-9][0-9]{0,17}|[1-8][0-9]{18}|9[0-1][0-9]{17}|92[0-1][0-9]{16}|922[0-2][0-9]{15}|9223[0-2][0-9]{14}|92233[0-6][0-9]{13}|922337[0-1][0-9]{12}|92233720[0-2][0-9]{10}|922337203[0-5][0-9]{9}|9223372036[0-7][0-9]{8}|92233720368[0-4][0-9]{7}|922337203685[0-3][0-9]{6}|9223372036854[0-6][0-9]{5}|92233720368547[0-6][0-9]{4}|922337203685477[0-4][0-9]{3}|9223372036854775[0-7][0-9]{2}|922337203685477580[0-6]|9223372036854775807)$",
                        description: "\u8BFB\u53D6\u65F6\u5BF9\u8C61\u7248\u672C\uFF1B\u65B0\u534F\u8BAE\u7CBE\u786EBIGINT\u5B57\u7B26\u4E32"
                      }
                    },
                    required: [
                      "id",
                      "expectedVersion"
                    ]
                  },
                  expectedUnitPrice: {
                    type: "string",
                    pattern: "^(?:0|[1-9][0-9]{0,11})(?:\\.[0-9]{1,8})?$",
                    description: "\u62A5\u4EF7/\u5546\u4E1A\u6761\u6B3E\u516B\u4F4D\u771F\u5B9E\u5019\u9009\u5355\u4F4D\u4EF7\uFF0C\u4E0D\u9759\u9ED8\u541E\u7B2C\u4E94\u4F4D"
                  },
                  taxRate: {
                    type: "string",
                    pattern: "^(?:0(?:\\.[0-9]{1,6})?|1(?:\\.0{1,6})?)$"
                  },
                  priceBasis: {
                    type: "string",
                    enum: [
                      "per_uom",
                      "piece",
                      "weight",
                      "length",
                      "fixed_total"
                    ],
                    description: "\u8BA1\u4EF7\u91CF\u7EF4\u5EA6"
                  },
                  pricingMode: {
                    type: "string",
                    enum: [
                      "unit",
                      "fixed_total"
                    ]
                  },
                  priceUomId: {
                    type: "string",
                    format: "uuid"
                  },
                  taxBasis: {
                    type: "string",
                    enum: [
                      "inclusive",
                      "exclusive"
                    ]
                  },
                  expectedTotalAmount: {
                    type: "string",
                    pattern: "^(?:0|[1-9][0-9]{0,15})(?:\\.[0-9]{1,4})?$"
                  },
                  amountPolicyRevisionId: {
                    type: "string",
                    format: "uuid"
                  }
                },
                required: [
                  "clientLineKey",
                  "item",
                  "quantity",
                  "dueOn",
                  "taxRate",
                  "priceBasis",
                  "pricingMode",
                  "taxBasis"
                ],
                oneOf: [
                  {
                    properties: {
                      pricingMode: {
                        const: "unit"
                      },
                      priceBasis: {
                        enum: [
                          "per_uom",
                          "piece",
                          "weight",
                          "length"
                        ]
                      }
                    },
                    required: [
                      "expectedUnitPrice",
                      "priceUomId",
                      "pricePolicyRevision"
                    ],
                    not: {
                      anyOf: [
                        {
                          required: [
                            "expectedTotalAmount"
                          ]
                        },
                        {
                          required: [
                            "amountPolicyRevisionId"
                          ]
                        }
                      ]
                    }
                  },
                  {
                    properties: {
                      pricingMode: {
                        const: "fixed_total"
                      },
                      priceBasis: {
                        const: "fixed_total"
                      }
                    },
                    required: [
                      "expectedTotalAmount",
                      "amountPolicyRevisionId"
                    ],
                    not: {
                      anyOf: [
                        {
                          required: [
                            "expectedUnitPrice"
                          ]
                        },
                        {
                          required: [
                            "priceUomId"
                          ]
                        },
                        {
                          required: [
                            "pricePolicyRevision"
                          ]
                        }
                      ]
                    }
                  }
                ]
              }
            },
            required: [
              "id",
              "draftRevisionId",
              "index",
              "clientLineKey",
              "body"
            ],
            $id: "urn:mrpmes:local:order.lifecycle.local.1:archiveLine",
            $schema: "https://json-schema.org/draft/2020-12/schema"
          },
          minItems: 1,
          maxItems: 500
        },
        references: {
          type: "array",
          items: {
            type: "object",
            additionalProperties: false,
            properties: {
              id: {
                type: "string",
                format: "uuid"
              },
              draftRevisionId: {
                type: "string",
                format: "uuid"
              },
              path: {
                type: "string"
              },
              kind: {
                type: "string"
              },
              mode: {
                type: "string",
                enum: [
                  "local_doc_ref_observation",
                  "local_id_observation"
                ]
              },
              requestedId: {
                type: "string",
                format: "uuid"
              },
              requestedVersion: {
                oneOf: [
                  {
                    type: "string"
                  },
                  {
                    type: "null"
                  }
                ]
              },
              observation: {
                type: "object"
              }
            },
            required: [
              "id",
              "draftRevisionId",
              "path",
              "kind",
              "mode",
              "requestedId",
              "requestedVersion",
              "observation"
            ],
            $id: "urn:mrpmes:local:order.lifecycle.local.1:archiveReference",
            $schema: "https://json-schema.org/draft/2020-12/schema"
          },
          minItems: 1,
          maxItems: 1e4
        },
        customerFiles: {
          type: "array",
          items: {
            type: "object",
            additionalProperties: false,
            properties: {
              id: {
                type: "string",
                format: "uuid"
              },
              contentDigest: {
                type: "string",
                pattern: "^[0-9a-f]{64}$"
              },
              content: {
                type: "object"
              },
              localFileComplete: {
                const: true
              },
              enterpriseUploadVerified: {
                const: false
              }
            },
            required: [
              "id",
              "contentDigest",
              "content",
              "localFileComplete",
              "enterpriseUploadVerified"
            ],
            $id: "urn:mrpmes:local:order.lifecycle.local.1:archiveFile",
            $schema: "https://json-schema.org/draft/2020-12/schema"
          },
          minItems: 1,
          maxItems: 500
        },
        sourceOriginals: {
          type: "object"
        }
      },
      required: [
        "profile",
        "codec",
        "origin",
        "body",
        "lines",
        "references",
        "customerFiles",
        "sourceOriginals"
      ],
      $id: "urn:mrpmes:local:order.lifecycle.local.1:archivePreimage",
      $schema: "https://json-schema.org/draft/2020-12/schema"
    }
  }
};

// docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/Q2/LOCAL订单闭环/根两红修后复测/原字节/docs/产品视觉交互设计/交互原型/src/domains/salesOrders/localOrderDraftArchive.js
var PROFILE = "order.lifecycle.local.1";
var CODEC = "order.lifecycle.local.full-draft.1";
var issuers = /* @__PURE__ */ new WeakMap();
var archives = /* @__PURE__ */ new WeakMap();
var copy = (x) => structuredClone(x);
var freeze3 = (x) => {
  if (x && typeof x === "object") {
    Object.values(x).forEach(freeze3);
    Object.freeze(x);
  }
  return x;
};
var equal = (a, b) => {
  try {
    return canonicalOrder(a) === canonicalOrder(b);
  } catch {
    return false;
  }
};
var uid2 = () => crypto.randomUUID();
var definitions = freeze3({ profile: PROFILE, codec: CODEC, scope: "owned local order draft archive, not enterprise issuance", kinds: ["local_registry", "local_issuer", "draft_revision", "draft_line", "draft_reference", "customer_file"], requiredPreimage: ["profile", "codec", "origin", "body", "lines", "references", "customerFiles", "sourceOriginals"], referenceModes: ["local_doc_ref_observation", "local_id_observation"], contentSchemas: localOrderLifecycleSchemas_default.schemas, approvalIssued: false, globalExecutionAuthorized: false });
function observed(p) {
  const v = inspectOrderDraft(p.session);
  if (v.state !== "readable" || !v.head || v.sourceObservation?.state !== "current") return { state: v.state === "readable" ? "source_unavailable" : v.state, reason: v.reason || "\u5148\u6838\u5DF2\u6536\u5230\u7684\u540C\u4E00\u539F\u7A3F\u548C\u4ECA\u5929\u6765\u6E90\u3002" };
  const r = v.records.findLast((x) => x.head.id === v.head.id && x.head.version === v.head.version), original = r && readOrderFixed(p.session, r.key);
  if (!original || !equal(original.head, v.head)) return { state: "original_unavailable" };
  return { state: "readable", authority: v.authority, original, frame: { draftId: v.head.id, draftVersion: v.head.version, contentDigest: v.head.localContentDigest, inputRevision: v.inputRevision, preparationRevision: v.preparationRevision, authorityRevision: v.authorityRevision, sourceObservation: v.sourceObservation, authority: v.authority, originalKey: r.key } };
}
function createLocalOrderArchiveIssuer(session) {
  const handle = Object.freeze({ kind: "local_order_archive_issuer" });
  issuers.set(handle, { session, inflight: false, generation: 0, registry: null, issuer: null, byDraft: /* @__PURE__ */ new Map(), history: [] });
  return handle;
}
async function produceLocalOrderDraftArchive(handle) {
  const p = issuers.get(handle);
  if (!p) return { ok: false, state: "owner_ended" };
  if (p.inflight) return { ok: false, state: "inflight" };
  const before = observed(p);
  if (before.state !== "readable") return { ok: false, state: before.state, reason: before.reason };
  if (before.authority.author !== true) return { ok: false, state: "local_author_denied" };
  const generation = ++p.generation;
  p.inflight = true;
  const unchanged = () => {
    const now = observed(p);
    return p.generation === generation && now.state === "readable" && equal(now.frame, before.frame);
  };
  try {
    const original = before.original, analysis = analyzeOrderMaterializationInput(original.head.body, original.sourceOriginals);
    if (analysis.state !== "local_typed_source_audited" || analysis.references.some((x) => !x.localMetadataObserved)) return { ok: false, state: "local_sources_incomplete" };
    const fileChecks = await Promise.all(original.sourceOriginals.customerEvidence.map(async (d) => ({ id: d.id, digest: await hashOrder(d.content), declared: d.contentDigest })));
    if (!unchanged()) return { ok: false, state: "changed_during_production" };
    if (fileChecks.some((d) => d.digest !== d.declared)) return { ok: false, state: "customer_file_digest_mismatch" };
    const bodyDigest = await hashOrder(original.head.body);
    if (!unchanged()) return { ok: false, state: "changed_during_production" };
    if (bodyDigest !== original.head.localContentDigest) return { ok: false, state: "local_body_digest_mismatch" };
    const key = original.head.id + ":" + original.head.version, priorHandle = p.byDraft.get(key), prior = priorHandle && archives.get(priorHandle);
    if (prior) {
      if (!equal(prior.original, original)) return { ok: false, state: "same_revision_conflict" };
      return { ok: true, state: "existing_local_archive", archive: priorHandle, archiveId: prior.archive.id, replayed: true };
    }
    const registry = p.registry || { id: uid2(), definition: definitions, definitionDigest: await hashOrder(definitions), schemaRows: await Promise.all(Object.entries(localOrderLifecycleSchemas_default.schemas).map(async ([name, schema]) => ({ id: uid2(), name, schema: copy(schema), digest: await hashOrder(schema), state: "active", profile: PROFILE }))) }, issuer = p.issuer || { id: uid2(), registryId: registry.id, tenantId: original.pureBusiness.tenantId, actorId: original.pureBusiness.actorId, scope: "this opaque draft owner only", enterpriseIssuer: false };
    if (!unchanged()) return { ok: false, state: "changed_during_production" };
    const revisionId = uid2(), origin = { draftId: original.head.id, draftVersion: original.head.version, originalKey: original.key, originReceiptId: original.nativeResponse.receipt.receiptId, localBodyDigest: bodyDigest }, lines = original.head.body.lines.map((body, index) => ({ id: uid2(), draftRevisionId: revisionId, index: index + 1, clientLineKey: body.clientLineKey, body: copy(body) })), references = analysis.references.map((ref2) => ({ id: uid2(), draftRevisionId: revisionId, path: ref2.path, kind: ref2.kind, mode: ref2.requestForm === "DocRef" ? "local_doc_ref_observation" : "local_id_observation", requestedId: ref2.requestedId, requestedVersion: ref2.requestedVersion, observation: copy(ref2.localObservation) })), customerFiles = original.sourceOriginals.customerEvidence.map((doc) => ({ id: doc.id, contentDigest: doc.contentDigest, content: copy(doc.content), localFileComplete: doc.localFileComplete, enterpriseUploadVerified: false }));
    const preimage = { profile: PROFILE, codec: CODEC, origin, body: copy(original.head.body), lines, references, customerFiles, sourceOriginals: copy(original.sourceOriginals) };
    const issues = localOrderSchemaErrors(localOrderLifecycleSchemas_default.schemas.archivePreimage, preimage);
    if (issues.length) return { ok: false, state: "local_archive_schema_invalid", issues };
    const contentDigest = await hashOrder(preimage);
    if (!unchanged()) return { ok: false, state: "changed_during_production" };
    const archive2 = freeze3({ id: revisionId, profile: PROFILE, codec: CODEC, registryId: registry.id, issuerId: issuer.id, contentSchemaRevisionId: registry.schemaRows.find((x) => x.name === "archivePreimage").id, origin, contentDigest, preimage, counts: { lines: lines.length, references: references.length, customerFiles: customerFiles.length }, globalExecutionAuthorized: false, enterpriseIssued: false, approval: null, scope: "actual born LOCAL revision/line/reference/file archive; no formal order or approval yet" }), archiveHandle = Object.freeze({ kind: "local_order_draft_archive" });
    p.registry = freeze3(registry);
    p.issuer = freeze3(issuer);
    archives.set(archiveHandle, { issuerHandle: handle, archive: archive2, original: freeze3(copy(original)), bornFrame: freeze3(copy(before.frame)) });
    p.byDraft.set(key, archiveHandle);
    p.history.push(archiveHandle);
    return { ok: true, state: "produced_local_archive", archive: archiveHandle, archiveId: revisionId, replayed: false };
  } finally {
    p.inflight = false;
  }
}
function readLocalOrderDraftArchive(handle) {
  const p = archives.get(handle), issuer = p && issuers.get(p.issuerHandle);
  if (!p || !issuer) return null;
  const o = observed(issuer);
  if (["owner_ended", "denied"].includes(o.state)) return null;
  return freeze3(copy({ archive: p.archive, registry: issuer.registry, issuer: issuer.issuer, bornFrame: p.bornFrame, current: o.state === "readable" && o.frame.draftId === p.archive.origin.draftId && o.frame.draftVersion === p.archive.origin.draftVersion && equal(o.original, p.original), currentLocalAuthority: o.authority || null, currentSourceFrame: o.frame || null, enterpriseIssued: false, globalExecutionAuthorized: false }));
}

// docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/Q2/LOCAL订单闭环/根两红修后复测/原字节/docs/产品视觉交互设计/交互原型/src/domains/salesOrders/localOrderLifecycle.js
var PROFILE2 = localOrderLifecycleSchemas_default.profile;
var owners2 = /* @__PURE__ */ new WeakMap();
var bySession = /* @__PURE__ */ new WeakMap();
var claims = /* @__PURE__ */ new Map();
var uid3 = () => crypto.randomUUID();
var copy2 = (x) => structuredClone(x);
var freeze4 = (x) => {
  if (x && typeof x === "object") {
    Object.values(x).forEach(freeze4);
    Object.freeze(x);
  }
  return x;
};
var equal2 = (a, b) => {
  try {
    return canonicalOrder(a) === canonicalOrder(b);
  } catch {
    return false;
  }
};
var roles = ["author", "commercial", "engineering", "credit", "capacity", "customer", "executor", "reader"];
var reviewRoles = roles.slice(1, 6);
var scaled = (v) => {
  const [a, b = ""] = v.split(".");
  return BigInt(a) * 1000000n + BigInt(b.padEnd(6, "0"));
};
var receiptKey = (command, key) => JSON.stringify([command, key]);
var sameReceiptIdentity = (a, b) => !!a && !!b && a.command === b.command && a.key === b.key && a.requestDigest === b.requestDigest;
var error = (state2, reason) => ({ ok: false, state: state2, reason });
var schemaErrors = (name, value) => {
  try {
    canonicalOrder(value);
    return localOrderSchemaErrors(localOrderLifecycleSchemas_default.schemas[name], value);
  } catch (e) {
    return [e.message];
  }
};
function observe(p) {
  const v = inspectOrderDraft(p.session);
  if (!p.reader || v.state === "denied" || v.state === "owner_ended") return { state: !p.reader ? "denied" : v.state, reason: "\u4ECA\u5929\u672C\u5730\u6765\u6E90\u6216\u4E8B\u9879\u8BFB\u53D6\u6743\u4E0D\u8DB3\u3002" };
  if (v.state !== "readable" || !v.head || v.sourceObservation?.state !== "current") return { state: v.state === "readable" ? "source_unavailable" : v.state, reason: "\u539F\u8BA2\u5355\u7ED3\u679C\u6216\u5F53\u524D\u6765\u6E90\u9700\u91CD\u6838\u3002", readable: true };
  return { state: "readable", readable: true, write: v.authority.author === true, frame: { head: v.head, inputRevision: v.inputRevision, preparationRevision: v.preparationRevision, authorityRevision: v.authorityRevision, sourceObservation: v.sourceObservation, authority: v.authority }, originalView: v };
}
function roleAllowed(p, role) {
  const o = observe(p);
  return o.state === "readable" && o.write && p.role === role && p.principals?.[role]?.active === true;
}
function frame2(p) {
  const o = observe(p);
  return { source: o.frame || null, authorityEpoch: p.authorityEpoch, actorEpoch: p.actorEpoch, planRevision: p.planRevision, orderVersion: p.order?.version || null };
}
function currentReport(p) {
  return !!p.report && observe(p).state === "readable" && equal2(p.report.sourceFrame, observe(p).frame) && p.report.authorityEpoch === p.authorityEpoch;
}
function currentReview(p, role, subject) {
  const r = p.reviews[role];
  return !!r && r.record.outcome === "approved" && r.record.subjectDigest === subject && r.reportId === p.report?.record.id && r.authorityEpoch === p.authorityEpoch && p.principals[role].active;
}
function createLocalOrderLifecycle(session) {
  if (!session || typeof session !== "object") return null;
  if (bySession.has(session)) return bySession.get(session);
  const h = Object.freeze({ kind: "local_order_lifecycle" });
  owners2.set(h, { session, archiveIssuer: createLocalOrderArchiveIssuer(session), archive: null, reader: true, role: "author", principals: null, registry: null, documents: /* @__PURE__ */ new Map(), policy: null, algorithm: null, rounding: null, report: null, reviews: {}, authorityEpoch: 0, actorEpoch: 0, planRevision: 0, plan: { batches: [] }, effectiveAt: "", confirmContext: null, inflight: false, pending: null, receipts: /* @__PURE__ */ new Map(), received: [], order: null, lines: [], terms: [], series: [], customerArchive: null, error: "" });
  bySession.set(session, h);
  return h;
}
function setLocalOrderActor(h, role) {
  const p = owners2.get(h);
  if (!p || !roles.includes(role)) return false;
  p.role = role;
  p.actorEpoch++;
  return true;
}
function setLocalOrderReader(h, on) {
  const p = owners2.get(h);
  if (!p) return false;
  p.reader = on === true;
  p.authorityEpoch++;
  return true;
}
function setLocalOrderRoleAvailability(h, role, on) {
  const p = owners2.get(h);
  if (!p?.principals?.[role] || !observe(p).readable) return false;
  p.principals[role].active = on === true;
  p.authorityEpoch++;
  return true;
}
async function document(kind, content, schemaId, documentId) {
  const names = { local_order_policy: "policy", local_commercial_algorithm: "algorithm", local_rounding_policy: "rounding", local_dependency_snapshot: "dependencySnapshot", local_validation_report: "report", local_customer_consumption_archive: "customerArchive", local_command_snapshot: "commandSnapshot", local_confirmation_source: "confirmContext" }, schemaName = names[kind] || (kind.endsWith("_review_evidence") ? "reviewEvidence" : kind.endsWith("_decision") ? "review" : null);
  if (!schemaName) throw Error("\u672A\u767B\u8BB0\u672C\u5730\u539F\u4EF6\u7C7B\u578B\u3002");
  const issues = schemaErrors(schemaName, content);
  if (issues.length) throw Error(kind + ": " + issues.join(";"));
  return freeze4({ id: documentId || (typeof content.id === "string" ? content.id : uid3()), kind, schemaId, schemaName, content: copy2(content), contentDigest: await hashOrder(content), enterpriseIssued: false });
}
async function prepareLocalOrderLifecycle(h) {
  const p = owners2.get(h);
  if (!p) return error("owner_ended");
  if (p.inflight || p.pending) return error(p.pending ? "pending_original" : "inflight");
  const o = observe(p);
  if (o.state !== "readable" || !o.write || p.role !== "author") return error("local_author_denied");
  p.inflight = true;
  const before = frame2(p);
  try {
    const produced = await produceLocalOrderDraftArchive(p.archiveIssuer);
    if (!produced.ok) return produced;
    const source = readLocalOrderDraftArchive(produced.archive);
    if (!source?.current) return error("archive_unavailable");
    const same = () => equal2(frame2(p), before) && observe(p).state === "readable";
    if (!same()) return error("changed_during_prepare");
    const schemaRows = p.registry ? [] : await Promise.all(Object.entries(localOrderLifecycleSchemas_default.schemas).map(async ([name, schema]) => ({ id: uid3(), name, schema: copy2(schema), digest: await hashOrder(schema), state: "active", profile: PROFILE2 }))), registry = p.registry || { id: uid3(), profile: PROFILE2, schemaIds: schemaRows.map((x) => x.id), catalogDigest: await hashOrder(localOrderLifecycleSchemas_default), state: "active", enterpriseIssued: false }, allSchemas = p.schemaRows || schemaRows, schemaId = (name) => allSchemas.find((x) => x.name === name).id;
    if (schemaErrors("registry", registry).length) return error("registry_schema_invalid");
    const principals = p.principals || Object.fromEntries(roles.map((role) => [role, { id: uid3(), role, active: true, tenantId: source.issuer.tenantId, issuerId: source.issuer.id, scope: "owned LOCAL lifecycle only; no enterprise delegation" }]));
    const originRecord = o.originalView.records.find((x) => x.key === source.archive.origin.originalKey);
    if (p.order && p.claim.archiveId !== source.archive.id) return error("consumed_draft_revision_changed");
    const policy = p.policy || await document("local_order_policy", { id: uid3(), version: "1", profile: PROFILE2, materializationRoles: ["commercial"], confirmationRoles: ["engineering", "credit", "capacity", "customer"], requireSeparateExecutor: true, immutableSourceDigest: true, maximumLines: 500, maximumBatches: 5e3, localLineKeyMaximum: 2e3, enterpriseIssued: false, confirmationBusinessDate: originRecord.nativeRequest.businessDate, confirmationOffset: "+08:00" }, schemaId("policy"));
    if (schemaErrors("policy", policy.content).length) return error("policy_schema_invalid");
    const algorithm = p.algorithm || await document("local_commercial_algorithm", { profile: PROFILE2, operation: "preserve exact approved decimal inputs; sum quantities with integer scale 6", amountDerivation: "no total divided into unit price; no tax/settlement calculation issued", unitPriceScale: 8, totalScale: 4 }, schemaId("algorithm"));
    const rounding = p.rounding || await document("local_rounding_policy", { profile: PROFILE2, operation: "no rounding of approved candidate unit price/total inputs; no derived amount issued" }, schemaId("rounding"));
    const issues = [], a = source.archive;
    for (const row of a.preimage.lines) issues.push(...schemaErrors("archiveLine", row));
    const original = o.originalView.records.find((x) => x.key === a.origin.originalKey), uoms = original?.sourceOriginals.uoms || {};
    for (const l of a.preimage.body.lines) {
      const uom = Object.values(uoms).find((x) => x.id === l.quantity.uomId), precision = uom?.quantityPrecision;
      if (!Number.isInteger(precision) || precision < 0 || precision > 6 || /[1-9]/.test((l.quantity.value.split(".")[1] || "").slice(precision))) issues.push("\u5019\u9009\u884C\u6570\u91CF\u4E0D\u6EE1\u8DB3\u5B9E\u9645\u672C\u5730\u5355\u4F4D\u7CBE\u5EA6\uFF1A" + l.clientLineKey);
    }
    const snapshot = await document("local_dependency_snapshot", { profile: PROFILE2, archiveId: a.id, archiveDigest: a.contentDigest, registryId: registry.id, policyId: policy.id, sourceFrame: o.frame, allReferenceRows: copy2(a.preimage.references), customerFiles: copy2(a.preimage.customerFiles), principals: copy2(principals), complete: true }, schemaId("dependencySnapshot"));
    const record = { id: uid3(), archiveId: a.id, contentDigest: a.contentDigest, policyId: policy.id, complete: true, localResult: issues.length ? "failed" : "passed", issues, lineCount: a.counts.lines, referenceCount: a.counts.references, dependencySnapshotId: snapshot.id };
    if (schemaErrors("report", record).length) return error("report_schema_invalid");
    const report = await document("local_validation_report", record, schemaId("report"));
    if (!same()) return error("changed_during_prepare");
    p.archive = produced.archive;
    p.schemaRows = freeze4(allSchemas);
    p.registry = freeze4(registry);
    p.principals = principals;
    p.policy = policy;
    p.algorithm = algorithm;
    p.rounding = rounding;
    for (const d of [policy, algorithm, rounding, snapshot, report]) p.documents.set(d.id, d);
    p.report = freeze4({ record, document: report, snapshot, sourceFrame: copy2(o.frame), authorityEpoch: p.authorityEpoch });
    p.reviews = {};
    p.error = "";
    return { ok: true, state: issues.length ? "local_validation_failed" : "local_validation_passed", reportId: record.id, archiveId: a.id, issues };
  } finally {
    p.inflight = false;
  }
}
function archive(p) {
  return p.archive && readLocalOrderDraftArchive(p.archive)?.archive;
}
function planIssues(p) {
  const issues = schemaErrors("batchPlan", p.plan);
  if (issues.length) return issues;
  if (!p.order) return ["\u5148\u5B9E\u9645\u7269\u5316\u672C\u5730\u8BA2\u5355\u3002"];
  const seen = /* @__PURE__ */ new Set(), sums = /* @__PURE__ */ new Map();
  for (const b of p.plan.batches) {
    const line = p.lines.find((x) => x.id === b.orderLineId);
    if (!line) {
      issues.push("\u5206\u6279\u4E0D\u5C5E\u6B64\u672C\u5730\u8BA2\u5355\u884C\u3002");
      continue;
    }
    if (seen.has(b.clientBatchKey)) issues.push("\u672C\u6B21\u5B8C\u6574\u8BA1\u5212\u6279\u6B21\u952E\u91CD\u590D\u3002");
    seen.add(b.clientBatchKey);
    if (b.quantity.uomId !== line.quantity.uomId) {
      issues.push("\u6279\u6B21\u5355\u4F4D\u4E0D\u7B49\u672C\u884C\u539F\u5355\u4F4D\u3002");
      continue;
    }
    const precision = line.quantityPrecision;
    if (/[1-9]/.test((b.quantity.value.split(".")[1] || "").slice(precision))) issues.push("\u6279\u6B21\u8D85\u5B9E\u9645\u672C\u5730\u5355\u4F4D\u6570\u91CF\u7CBE\u5EA6\u3002");
    sums.set(line.id, (sums.get(line.id) || 0n) + scaled(b.quantity.value));
  }
  for (const l of p.lines) if ((sums.get(l.id) || 0n) !== scaled(l.quantity.value)) issues.push("\u9010\u884C\u5168\u90E8\u6279\u6B21\u548C\u4E0D\u7B49\u672C\u5730\u83B7\u51C6\u884C\u91CF\uFF1A" + l.clientLineKey);
  return issues;
}
function updateLocalOrderCommitmentPlan(h, plan) {
  const p = owners2.get(h);
  if (!p || p.inflight || p.pending || !roleAllowed(p, "author") || p.order?.state !== "draft") return false;
  try {
    canonicalOrder(plan);
  } catch {
    return false;
  }
  p.plan = copy2(plan);
  p.planRevision++;
  p.confirmContext = null;
  for (const role of ["engineering", "credit", "capacity", "customer"]) delete p.reviews[role];
  return true;
}
function updateLocalOrderConfirmationTime(h, value) {
  const p = owners2.get(h);
  if (!p || p.inflight || p.pending || !roleAllowed(p, "author") || p.order?.state !== "draft" || typeof value !== "string") return false;
  p.effectiveAt = value;
  p.planRevision++;
  p.confirmContext = null;
  for (const role of ["engineering", "credit", "capacity", "customer"]) delete p.reviews[role];
  return true;
}
function confirmationContextCurrent(p) {
  const c = p.confirmContext?.content;
  return !!c && currentReport(p) && c.planRevision === p.planRevision && c.authorityEpoch === p.authorityEpoch && c.order.id === p.order?.id && c.order.version === p.order?.version && c.effectiveAt === p.effectiveAt && equal2(c.sourceFrame, observe(p).frame);
}
async function prepareLocalOrderCommitmentContext(h) {
  const p = owners2.get(h);
  if (!p || p.inflight || p.pending || !roleAllowed(p, "author") || !currentReport(p) || p.order?.state !== "draft") return error("preparation_not_authorized");
  const issues = planIssues(p);
  issues.push(...orderTimeIssues(p));
  if (issues.length) return error("commitment_context_invalid", issues.join(";"));
  p.inflight = true;
  const before = frame2(p);
  try {
    const d = await document("local_confirmation_source", { profile: PROFILE2, order: p.order, lines: p.lines, terms: p.terms, plan: p.plan, effectiveAt: p.effectiveAt, policyId: p.policy.id, dependencySnapshotId: p.report.snapshot.id, reportId: p.report.record.id, sourceFrame: observe(p).frame, authorityEpoch: p.authorityEpoch, planRevision: p.planRevision }, p.schemaRows.find((x) => x.name === "confirmContext").id);
    if (!equal2(frame2(p), before) || !roleAllowed(p, "author") || !currentReport(p)) return error("changed_during_preparation");
    p.confirmContext = d;
    p.documents.set(d.id, d);
    for (const role of ["engineering", "credit", "capacity", "customer"]) delete p.reviews[role];
    return { ok: true, state: "produced_local_confirmation_context", contextId: d.id };
  } finally {
    p.inflight = false;
  }
}
function orderTimeIssues(p) {
  const errors = localOrderSchemaErrors(localOrderLifecycleSchemas_default.schemas.confirmRequest.properties.payload.properties.effectiveAt, p.effectiveAt);
  if (errors.length) return errors;
  if (p.effectiveAt.slice(0, 10) !== p.policy.content.confirmationBusinessDate || !p.effectiveAt.endsWith(p.policy.content.confirmationOffset)) return ["\u672C\u5730\u653F\u7B56\u53EA\u5141\u8BB8\u539F\u4E8B\u9879\u4E1A\u52A1\u65E5\u53CA+08:00\u6548\u529B\u65F6\u70B9\uFF0C\u5386\u53F2\u6216\u5176\u5B83\u65F6\u533A\u987B\u53E6\u6709\u660E\u786E\u653F\u7B56\u3002"];
  return [];
}
async function reviewSubject(p, role) {
  const a = archive(p);
  return hashOrder(role === "commercial" ? { profile: PROFILE2, archiveId: a.id, archiveDigest: a.contentDigest, reportId: p.report.record.id, policyId: p.policy.id } : { profile: PROFILE2, order: p.order, lines: p.lines, terms: p.terms, plan: p.plan, effectiveAt: p.effectiveAt, confirmationSourceId: p.confirmContext?.id || null, confirmationSourceDigest: p.confirmContext?.contentDigest || null, policyId: p.policy.id, reportId: p.report.record.id, purpose: "order_confirm" });
}
async function recordLocalOrderReview(h, { outcome = "approved", reason } = {}) {
  const p = owners2.get(h);
  if (!p || p.inflight || p.pending) return error(p ? "inflight" : "owner_ended");
  const role = p.role;
  if (!reviewRoles.includes(role) || !roleAllowed(p, role) || !currentReport(p) || p.report.record.localResult !== "passed") return error("review_not_authorized");
  if (role !== "commercial" && (p.order?.state !== "draft" || planIssues(p).length || !confirmationContextCurrent(p))) return error("plan_not_ready");
  if (typeof reason !== "string" || ![...reason].length || [...reason].length > 2e3 || !["approved", "rejected"].includes(outcome)) return error("invalid_review_input");
  p.inflight = true;
  const before = frame2(p);
  try {
    const subjectDigest = await reviewSubject(p, role), evidence = await document("local_" + role + "_review_evidence", { profile: PROFILE2, role, actorId: p.principals[role].id, subjectDigest, outcome, reason, scope: role === "commercial" ? { archive: archive(p) } : { order: p.order, lines: p.lines, terms: p.terms, batches: p.plan.batches, effectiveAt: p.effectiveAt, confirmationSource: copy2(p.confirmContext), purpose: "order_confirm" }, enterpriseIssued: false }, p.schemaRows.find((x) => x.name === "reviewEvidence").id), record = { id: uid3(), role, actorId: p.principals[role].id, subjectDigest, outcome, reason, policyId: p.policy.id, evidenceId: evidence.id, authorityEpoch: p.authorityEpoch };
    if (schemaErrors("review", record).length) return error("review_schema_invalid");
    const decision = await document("local_" + role + "_decision", record, p.schemaRows.find((x) => x.name === "review").id);
    if (!equal2(frame2(p), before) || !roleAllowed(p, role) || !currentReport(p)) return error("changed_during_review");
    p.documents.set(evidence.id, evidence);
    p.documents.set(decision.id, decision);
    p.reviews[role] = freeze4({ record, evidence, decision, reportId: p.report.record.id, authorityEpoch: p.authorityEpoch });
    return { ok: true, state: "recorded_local_" + outcome, decisionId: record.id, evidenceId: evidence.id };
  } finally {
    p.inflight = false;
  }
}
async function buildLocalOrderRequest(h, command, { key, businessDate, reason, effectiveAt } = {}) {
  const p = owners2.get(h);
  if (!p || !["materialize", "confirm"].includes(command)) return null;
  if (p.pending || !currentReport(p)) return null;
  const a = archive(p);
  if (!a) return null;
  let payload, approvalRef;
  if (command === "materialize") {
    const subject = await reviewSubject(p, "commercial");
    if (!currentReview(p, "commercial", subject)) return null;
    approvalRef = p.reviews.commercial.record.id;
    payload = { draft: { id: a.origin.draftId, expectedVersion: a.origin.draftVersion }, contentDigest: a.contentDigest, dependencySnapshotId: p.report.snapshot.id, validationReportId: p.report.record.id };
  } else {
    if (planIssues(p).length || !confirmationContextCurrent(p) || effectiveAt !== void 0 && effectiveAt !== p.effectiveAt) return null;
    const subject = await reviewSubject(p, "customer");
    if (["engineering", "credit", "capacity", "customer"].some((role) => !currentReview(p, role, subject))) return null;
    const policyDoc = { id: p.policy.id, contentSchemaRevisionId: p.policy.schemaId, contentDigest: p.policy.contentDigest };
    payload = { order: { id: p.order.id, expectedVersion: p.order.version }, lines: p.lines.map((l) => ({ id: l.id, expectedVersion: l.version, commercialTermsRevisionId: l.termsId })), engineeringApprovalRef: p.reviews.engineering.record.id, creditApprovalRef: p.reviews.credit.record.id, capacityCommitmentRef: p.reviews.capacity.record.id, commitmentPolicyRevisionId: p.policy.id, commitmentPolicyRevision: policyDoc, effectiveAt: p.effectiveAt, sourceContext: { id: p.confirmContext.id, contentSchemaRevisionId: p.confirmContext.schemaId, contentDigest: p.confirmContext.contentDigest }, commitmentBatches: p.plan.batches.map((b) => ({ ...copy2(b), kind: "new", evidence: { documentRevisionId: p.reviews.customer.evidence.id, contentDigest: p.reviews.customer.evidence.contentDigest } })) };
  }
  const request = { schemaVersion: PROFILE2 + ".command", idempotencyKey: key, businessDate, reason, payload, ...approvalRef ? { approvalRef } : {}, ...command === "confirm" ? { dependencySnapshotId: p.report.snapshot.id } : {} };
  if (schemaErrors(command + "Request", request).length) return null;
  return freeze4(request);
}
function completeResult(command, result) {
  const issues = schemaErrors(command + "Result", result);
  if (issues.length) throw Error(issues.join(";"));
}
async function executeLocalOrderRequest(h, command, request, { delivery = "received" } = {}) {
  const p = owners2.get(h);
  if (!p || !["materialize", "confirm"].includes(command)) return error("owner_ended");
  const o = observe(p);
  if (!o.readable) return error(o.state);
  const schema = schemaErrors(command + "Request", request);
  if (schema.length) return error("request_schema_invalid", schema.join(";"));
  const entryFrame = frame2(p);
  request = freeze4(copy2(request));
  const key = receiptKey(command, request.idempotencyKey), requestDigest = await hashOrder(request);
  if (!equal2(frame2(p), entryFrame)) return error("changed_during_execution");
  if (!observe(p).readable) return error("read_denied");
  const old = p.receipts.get(key);
  if (old) {
    if (old.command !== command || old.key !== request.idempotencyKey) return error("original_identity_conflict");
    if (old.requestDigest !== requestDigest) return error("idempotency_payload_conflict");
    if (!p.received.includes(key)) p.received.push(key);
    if (sameReceiptIdentity(p.pending, old)) p.pending = null;
    return { ok: true, state: "replayed_local_result", response: copy2(old.response), replayed: true };
  }
  if (p.pending) return error("pending_original");
  if (p.inflight) return error("inflight");
  if (!roleAllowed(p, "executor") || !currentReport(p)) return error("execution_not_authorized");
  const expected = await buildLocalOrderRequest(h, command, { key: request.idempotencyKey, businessDate: request.businessDate, reason: request.reason, effectiveAt: request.payload.effectiveAt });
  if (!expected || !equal2(expected, request)) return error("request_not_from_current_owned_sources");
  if (!equal2(frame2(p), entryFrame)) return error("changed_during_execution");
  p.inflight = true;
  const before = entryFrame;
  try {
    const a = archive(p), claimKey = p.principals.author.tenantId + ":" + a.origin.draftId;
    if (command === "materialize" && claims.has(claimKey)) return error("draft_already_materialized");
    if (command === "confirm" && p.order?.state !== "draft") return error("order_not_draft");
    const receiptId = uid3(), snapshotId = uid3();
    let result, born;
    if (command === "materialize") {
      const order = { id: uid3(), sourceDraftId: a.origin.draftId, sourceDraftRevisionId: a.id, version: "1", state: "draft", customer: a.preimage.body.customer, legalEntity: a.preimage.body.legalEntity, site: a.preimage.body.site, currencyCode: a.preimage.body.currencyCode, customerOrderNo: a.preimage.body.customerOrderNo }, conversionId = uid3(), claim = { id: uid3(), draftId: a.origin.draftId, tenantId: p.principals.author.tenantId, archiveId: a.id, conversionId, orderId: order.id, receiptId, permanent: true }, original = observe(p).originalView.records.find((x) => x.key === a.origin.originalKey), lines = a.preimage.lines.map((row) => {
        const q = row.body.quantity, uom = Object.values(original.sourceOriginals.uoms).find((x) => x.id === q.uomId);
        return { id: uid3(), draftLineId: row.id, clientLineKey: row.clientLineKey, orderId: order.id, version: "1", quantity: copy2(q), quantityPrecision: uom.quantityPrecision, item: row.body.item, specRevision: row.body.specRevision || null, dueOn: row.body.dueOn, termsId: uid3() };
      }), terms = lines.map((line, i) => ({ id: line.termsId, orderLineId: line.id, termsNo: 1, scopeQuantity: copy2(line.quantity), currencyCode: order.currencyCode, pricing: copy2(a.preimage.lines[i].body), roundingPolicyRevisionId: p.rounding.id, algorithmRevisionId: p.algorithm.id, evidenceRevisionId: p.reviews.commercial.evidence.id, approvalId: p.reviews.commercial.record.id, sourceDigest: a.contentDigest, receiptId }));
      result = { orderId: order.id, state: "draft", sourceDraftId: a.origin.draftId, lineMappings: lines.map((l) => ({ clientLineKey: l.clientLineKey, formalLineId: l.id, version: l.version })), hasMore: false, commercialTermsMappings: terms.map((t) => ({ orderLineId: t.orderLineId, termsRevisionId: t.id, termsNo: t.termsNo })) };
      const approvalBinding = { id: uid3(), approvalId: p.reviews.commercial.record.id, command: "order.materializeDraft", archiveId: a.id, contentDigest: a.contentDigest, dependencySnapshotId: p.report.snapshot.id, policyId: p.policy.id, receiptId };
      born = { order, lines, terms, claim, approvalBinding, conversion: { id: conversionId, draftRevisionId: a.id, claimId: claim.id, orderId: order.id, approvalBindingId: approvalBinding.id, receiptId } };
    } else {
      const series = p.plan.batches.map((b, i) => ({ clientBatchKey: b.clientBatchKey, orderLineId: b.orderLineId, seriesId: uid3(), seriesVersion: "1", commitmentRevisionId: uid3(), quantity: copy2(b.quantity), dueOn: b.dueOn })), units = p.lines.map((l) => ({ orderLineId: l.id, customer: p.order.customer, legalEntity: p.order.legalEntity, specRevision: l.specRevision, purpose: "order_confirm", quantity: copy2(l.quantity), commercialTermsRevisionId: l.termsId, batchKeys: series.filter((b) => b.orderLineId === l.id).map((b) => b.clientBatchKey), customerDecisionId: p.reviews.customer.record.id })), customerArchive = await document("local_customer_consumption_archive", { profile: PROFILE2, complete: true, units, decision: copy2(p.reviews.customer), sourceContext: request.payload.sourceContext, effectiveAt: request.payload.effectiveAt, applicationUses: [{ id: uid3(), kind: "created", purpose: "order_confirm", customerDecisionId: p.reviews.customer.record.id, scopeLineIds: p.lines.map((x) => x.id) }] }, p.schemaRows.find((x) => x.name === "customerArchive").id);
      result = { orderId: p.order.id, confirmedLineIds: p.lines.map((l) => l.id), customerEligibility: { complete: true, eligibility: "eligible", unitCount: units.length, archive: { id: customerArchive.id, schemaRevisionId: customerArchive.schemaId, sha256: customerArchive.contentDigest }, applicationIds: customerArchive.content.applicationUses.map((x) => x.id) }, orderVersion: (BigInt(p.order.version) + 1n).toString(), commitmentSeries: series };
      born = { series, customerArchive, order: { ...p.order, version: result.orderVersion, state: "confirmed" } };
    }
    completeResult(command, result);
    const response = freeze4({ schemaVersion: PROFILE2 + ".response", profile: PROFILE2, command: "order." + (command === "materialize" ? "materializeDraft" : "confirm"), result, receipt: { receiptId, snapshotId, requestDigest, replayed: false }, enterpriseIssued: false, globalExecutionAuthorized: false }), requestArchive = await document("local_command_snapshot", { profile: PROFILE2, command, request: copy2(request), response, actor: copy2(p.principals.executor) }, p.schemaRows.find((x) => x.name === "commandSnapshot").id, snapshotId);
    if (!equal2(frame2(p), before) || !roleAllowed(p, "executor") || !currentReport(p)) return error("changed_during_execution");
    if (command === "materialize" && claims.has(claimKey)) return error("draft_already_materialized");
    if (command === "materialize") {
      claims.set(claimKey, freeze4(born.claim));
      p.claim = freeze4(born.claim);
      p.conversion = freeze4(born.conversion);
      p.approvalBinding = freeze4(born.approvalBinding);
      p.order = freeze4(born.order);
      p.lines = freeze4(born.lines);
      p.terms = freeze4(born.terms);
    } else {
      p.order = freeze4(born.order);
      p.series = freeze4(born.series);
      p.customerArchive = born.customerArchive;
      p.documents.set(born.customerArchive.id, born.customerArchive);
    }
    p.documents.set(requestArchive.id, requestArchive);
    const record = freeze4({ command, key: request.idempotencyKey, requestDigest, request: copy2(request), response, snapshotId: requestArchive.id });
    p.receipts.set(key, record);
    if (delivery === "unknown") {
      p.pending = freeze4({ command, key: request.idempotencyKey, requestDigest });
      return { ok: true, state: "local_delivery_unknown", locator: copy2(p.pending) };
    }
    p.received.push(key);
    return { ok: true, state: "received_local_result", response: copy2(response), replayed: false };
  } finally {
    p.inflight = false;
  }
}
function readLocalOrderResult(h, locator) {
  const p = owners2.get(h);
  if (!p || !observe(p).readable) return error("read_denied");
  if (!locator || typeof locator !== "object" || Array.isArray(locator) || !["materialize", "confirm"].includes(locator.command) || typeof locator.key !== "string" || [...locator.key].length < 1 || [...locator.key].length > 128 || Object.keys(locator).some((k) => !["command", "key", "requestDigest"].includes(k)) || Object.hasOwn(locator, "requestDigest") && (typeof locator.requestDigest !== "string" || !/^[0-9a-f]{64}$/.test(locator.requestDigest))) return error("invalid_locator");
  const key = receiptKey(locator.command, locator.key), r = p.receipts.get(key);
  if (!r) return error("original_not_found");
  if (r.command !== locator.command || r.key !== locator.key || Object.hasOwn(locator, "requestDigest") && locator.requestDigest !== r.requestDigest) return error("original_identity_conflict");
  if (p.pending && !sameReceiptIdentity(p.pending, r)) return error("another_original_pending");
  if (!p.received.includes(key)) p.received.push(key);
  if (sameReceiptIdentity(p.pending, r)) p.pending = null;
  return { ok: true, state: "read_original_local_result", record: copy2(r) };
}
function inspectLocalOrderLifecycle(h) {
  const p = owners2.get(h);
  if (!p) return { state: "owner_ended" };
  const o = observe(p);
  if (!o.readable) return freeze4({ state: o.state, reason: o.reason, order: null, documents: null, records: null });
  const hasUnknown = !!p.pending;
  return freeze4(copy2({ state: hasUnknown ? "pending_original" : o.state, profile: PROFILE2, reader: p.reader, role: p.role, authorityEpoch: p.authorityEpoch, principals: p.principals, registry: p.registry, schemaRows: p.schemaRows || [], archive: archive(p), policy: p.policy, algorithm: p.algorithm, rounding: p.rounding, report: p.report, reportCurrent: currentReport(p), reviews: p.reviews, order: hasUnknown ? null : p.order, lines: hasUnknown ? null : p.lines, terms: hasUnknown ? null : p.terms, claim: hasUnknown ? null : p.claim || null, conversion: hasUnknown ? null : p.conversion || null, approvalBinding: hasUnknown ? null : p.approvalBinding || null, series: hasUnknown ? null : p.series, customerArchive: hasUnknown ? null : p.customerArchive, plan: p.plan, effectiveAt: p.effectiveAt, confirmationContext: p.confirmContext, confirmationContextCurrent: confirmationContextCurrent(p), planIssues: p.order ? planIssues(p) : ["\u5148\u5B9E\u9645\u7269\u5316\u672C\u5730\u8BA2\u5355\u3002"], planRevision: p.planRevision, pending: p.pending, inflight: p.inflight, records: p.received.map((key) => p.receipts.get(key)), documents: hasUnknown ? null : [...p.documents.values()], enterpriseIssued: false, globalExecutionAuthorized: false, error: p.error }));
}

// docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/Q2/LOCAL订单闭环/根两红修后复测/原字节/docs/产品视觉交互设计/交互原型/src/domains/salesOrders/LocalOrderLifecycleWorkspace.jsx
import React2, { useState as useState2 } from "file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E4%BA%A4%E4%BA%92%E5%8E%9F%E5%9E%8B/node_modules/react/index.js";

// docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/Q2/LOCAL订单闭环/根两红修后复测/原字节/docs/产品视觉交互设计/交互原型/src/shared/WorkspaceSession.jsx
import React, { createContext, useContext, useLayoutEffect, useReducer, useRef, useState } from "file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E4%BA%A4%E4%BA%92%E5%8E%9F%E5%9E%8B/node_modules/react/index.js";
var WorkspaceSession = createContext(null);
function WorkspaceSessionProvider({ children }) {
  const values = useRef(new Map(globalThis["__independent_4ae65c53291744db95b2064b769e82fd"] || []));
  return /* @__PURE__ */ React.createElement(WorkspaceSession.Provider, { value: values.current }, children);
}
function useSession() {
  const values = useContext(WorkspaceSession);
  if (!values) throw new Error("WorkspaceSessionProvider is required");
  return values;
}
function useWorkspaceState(key, initialValue) {
  const values = useSession();
  const [value, setValue] = useState(() => values.has(key) ? values.get(key) : typeof initialValue === "function" ? initialValue() : initialValue);
  useLayoutEffect(() => {
    values.set(key, value);
  }, [values, key, value]);
  return [value, setValue];
}

// docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/Q2/LOCAL订单闭环/根两红修后复测/原字节/docs/产品视觉交互设计/交互原型/src/domains/salesOrders/LocalOrderLifecycleWorkspace.jsx
var recordKey = (command, key) => JSON.stringify([command, key]);
var roleNames = { author: "\u8BA2\u5355\u7F16\u5236", commercial: "\u72EC\u7ACB\u5546\u4E1A\u6838\u51C6", engineering: "\u5DE5\u7A0B\u786E\u8BA4", credit: "\u4FE1\u7528\u786E\u8BA4", capacity: "\u5BB9\u91CF\u627F\u8BFA", customer: "\u5BA2\u6237\u8303\u56F4\u6838\u5B9E", executor: "\u6267\u884C\u529E\u7406", reader: "\u539F\u4EF6\u53EA\u8BFB" };
var commands = { materialize: "\u7269\u5316\u8BA2\u5355", confirm: "\u786E\u8BA4\u8BA2\u5355" };
function LocalOrderLifecycleWorkspace({ onBack }) {
  const [drafts, setDrafts] = useWorkspaceState("sales.order.completeDraft.v1", () => ({ groups: [], selected: null, next: 1 })), [store, setStore] = useWorkspaceState("sales.order.local.lifecycle.v1", () => ({ items: [] })), [busy, setBusy] = useState2(false), [error2, setError] = useState2(""), [reason, setReason] = useState2("\u5DF2\u6838\u672C\u4E8B\u9879\u5168\u90E8\u6765\u6E90\u3001\u8303\u56F4\u548C\u5B9E\u9645\u8D23\u4EFB"), [outcome, setOutcome] = useState2("approved"), [delivery, setDelivery] = useState2("received"), [tick, setTick] = useState2(0), [lineIndex, setLineIndex] = useState2(0);
  const group = drafts.groups.find((x) => x.id === drafts.selected), c = group?.cases.find((x) => x.id === group.selected), entry = store.items.find((x) => x.group === group?.id && x.caseId === c?.id), v = entry ? inspectLocalOrderLifecycle(entry.handle) : null, source = c ? inspectOrderDraft(c.session) : null, readable2 = v && !["owner_ended", "denied"].includes(v.state), known = readable2 && v.state !== "pending_original", batches = Array.isArray(v?.plan?.batches) ? v.plan.batches : [], validBatchShape = batches.every((b) => b && typeof b === "object" && b.quantity && typeof b.quantity === "object"), line = v?.lines?.[Math.min(lineIndex, Math.max(0, (v?.lines?.length || 0) - 1))], edit = known && v.role === "author" && v.order?.state === "draft" && !busy;
  const updateEntry = (fn) => setStore((x) => ({ ...x, items: x.items.map((p) => p === entry ? fn(p) : p) })), redraw = () => setTick((x) => x + 1), run = async (fn) => {
    if (busy) return;
    setBusy(true);
    try {
      const r = await fn();
      if (r?.ok === false) setError(r.reason || r.state);
      else setError("");
      redraw();
      return r;
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }, create = () => {
    if (!c || entry) return;
    const handle = createLocalOrderLifecycle(c.session);
    setStore((x) => ({ ...x, items: [...x.items, { group: group.id, caseId: c.id, handle, selectedRecord: null, planText: null }] }));
  }, patch = (fn) => {
    if (!edit) return;
    const plan = { batches: structuredClone(batches) };
    fn(plan);
    if (updateLocalOrderCommitmentPlan(entry.handle, plan)) {
      updateEntry((x) => ({ ...x, planText: null }));
      redraw();
    }
  }, submit = (command) => run(async () => {
    const request = await buildLocalOrderRequest(entry.handle, command, { key: "LOCAL-ORDER-" + command + "-" + crypto.randomUUID(), businessDate: source?.input?.businessDate || "2026-10-28", reason, effectiveAt: v.effectiveAt });
    if (!request) return { ok: false, reason: "\u540C\u4E00\u7A3F\u3001\u5B8C\u6574\u5206\u6279\u6216\u5F53\u524D\u72EC\u7ACB\u8D23\u4EFB\u8BB0\u5F55\u9700\u8865\u6838\u3002" };
    const r = await executeLocalOrderRequest(entry.handle, command, request, { delivery });
    if (r.ok && r.state !== "local_delivery_unknown") updateEntry((x) => ({ ...x, selectedRecord: recordKey(command, request.idempotencyKey) }));
    return r;
  }), record = v?.records?.find((x) => recordKey(x.command, x.key) === entry?.selectedRecord) || v?.records?.at(-1), reviewOK = (role) => v?.reviews?.[role]?.record?.outcome === "approved" && v?.reviews?.[role]?.reportId === v?.report?.record?.id && v?.reviews?.[role]?.authorityEpoch === v?.authorityEpoch;
  const canMaterialize = known && !v.order && v.reportCurrent && v.report?.record.localResult === "passed" && v.role === "executor" && reviewOK("commercial"), canConfirm = known && v.order?.state === "draft" && v.role === "executor" && v.reportCurrent && v.confirmationContextCurrent && !v.planIssues.length && ["engineering", "credit", "capacity", "customer"].every(reviewOK), canReview = known && ["commercial", "engineering", "credit", "capacity", "customer"].includes(v.role) && v.reportCurrent && v.report?.record.localResult === "passed" && (v.role === "commercial" || v.order?.state === "draft" && v.confirmationContextCurrent && !v.planIssues.length);
  return /* @__PURE__ */ React2.createElement("div", { className: "olocal", "data-local-render": tick }, /* @__PURE__ */ React2.createElement("header", { className: "olocal-card" }, /* @__PURE__ */ React2.createElement("small", null, "\u5177\u540D\u5408\u6210\u529E\u7406 \xB7 order.lifecycle.local.1"), /* @__PURE__ */ React2.createElement("h1", null, "\u8FD9\u5F20\u8BA2\u5355\uFF0C\u4ECE\u539F\u7A3F\u529E\u5230\u5206\u6279\u786E\u8BA4"), /* @__PURE__ */ React2.createElement("p", null, "\u672C\u5730\u539F\u578B\u5B9E\u9645\u751F\u6210\u767B\u8BB0\u3001\u6765\u6E90\u539F\u4EF6\u3001\u6838\u51C6\u8BB0\u5F55\u3001\u8BA2\u5355\u4E0E\u6761\u6B3E\uFF0C\u518D\u9010\u6279\u786E\u8BA4\u3002\u5E2D\u4F4D\u548C\u653F\u7B56\u5C5E\u4E8E\u5F53\u524D\u672C\u5730\u7248\u672C\uFF0C\u4E0D\u4EE3\u8868\u4F01\u4E1A\u5DF2\u53D1\u884C\u6216\u771F\u5B9E\u751F\u4EA7\u4E1A\u52A1\u3002"), /* @__PURE__ */ React2.createElement("ol", null, /* @__PURE__ */ React2.createElement("li", null, "\u6838\u539F\u7A3F\u5E76\u751F\u4EA7\u5B8C\u6574\u6765\u6E90"), /* @__PURE__ */ React2.createElement("li", null, "\u72EC\u7ACB\u6838\u51C6\u5546\u4E1A\u8303\u56F4"), /* @__PURE__ */ React2.createElement("li", null, "\u4E00\u6B21\u6027\u7269\u5316\u8BA2\u5355"), /* @__PURE__ */ React2.createElement("li", null, "\u7F16\u5206\u6279\u5E76\u6838\u72EC\u7ACB\u8D23\u4EFB"), /* @__PURE__ */ React2.createElement("li", null, "\u786E\u8BA4\u6216\u6309\u539F\u952E\u6838\u7ED3\u679C")), /* @__PURE__ */ React2.createElement("button", { className: "secondary", onClick: onBack, disabled: busy }, "\u56DE\u539F\u8BA2\u5355\u4EFB\u52A1")), /* @__PURE__ */ React2.createElement("section", { className: "olocal-card" }, /* @__PURE__ */ React2.createElement("h2", null, "1 \xB7 \u539F\u4E8B\u9879\u4E0E\u5F53\u524D\u5E2D\u4F4D"), /* @__PURE__ */ React2.createElement("div", { className: "olocal-grid" }, /* @__PURE__ */ React2.createElement("label", null, "\u539F\u6765\u6E90\u7EC4", /* @__PURE__ */ React2.createElement("select", { "aria-label": "LOCAL\u8BA2\u5355\u6765\u6E90\u7EC4", disabled: busy, value: drafts.selected ?? "", onChange: (e) => setDrafts((x) => ({ ...x, selected: Number(e.target.value) })) }, /* @__PURE__ */ React2.createElement("option", { value: "", disabled: true }, "\u5148\u5B8C\u6210\u539F\u8349\u7A3F"), drafts.groups.map((g) => /* @__PURE__ */ React2.createElement("option", { key: g.id, value: g.id }, "\u6765\u6E90\u7EC4", g.id)))), /* @__PURE__ */ React2.createElement("label", null, "\u539F\u4E8B\u9879", /* @__PURE__ */ React2.createElement("select", { "aria-label": "LOCAL\u8BA2\u5355\u539F\u4E8B\u9879", disabled: busy || !group, value: group?.selected ?? "", onChange: (e) => {
    setLineIndex(0);
    setDrafts((x) => ({ ...x, groups: x.groups.map((g) => g === group ? { ...g, selected: Number(e.target.value) } : g) }));
  } }, group?.cases.map((x) => /* @__PURE__ */ React2.createElement("option", { key: x.id, value: x.id }, "\u4E8B\u9879", x.id)))), entry && /* @__PURE__ */ React2.createElement(React2.Fragment, null, /* @__PURE__ */ React2.createElement("label", null, "\u672C\u5730\u8D23\u4EFB\u5E2D\u4F4D", /* @__PURE__ */ React2.createElement("select", { "aria-label": "LOCAL\u8BA2\u5355\u8D23\u4EFB\u5E2D\u4F4D", disabled: busy, value: v?.role || "reader", onChange: (e) => {
    setLocalOrderActor(entry.handle, e.target.value);
    redraw();
  } }, Object.entries(roleNames).map(([key, name]) => /* @__PURE__ */ React2.createElement("option", { key, value: key }, name)))), /* @__PURE__ */ React2.createElement("label", null, "\u672C\u5730\u8BFB\u53D6\u573A\u666F", /* @__PURE__ */ React2.createElement("select", { "aria-label": "LOCAL\u8BA2\u5355\u8BFB\u53D6\u573A\u666F", disabled: busy, value: v?.state === "denied" ? "denied" : "readable", onChange: (e) => {
    setLocalOrderReader(entry.handle, e.target.value === "readable");
    redraw();
  } }, /* @__PURE__ */ React2.createElement("option", { value: "readable" }, "\u5F53\u524D\u53EF\u8BFB"), /* @__PURE__ */ React2.createElement("option", { value: "denied" }, "\u64A4\u9500\u672C\u5730\u8BFB\u53D6"))))), !entry && /* @__PURE__ */ React2.createElement("button", { disabled: busy || source?.state !== "readable" || !source?.head, onClick: create }, "\u6CBF\u8FD9\u4E2A\u5DF2\u6536\u539F\u7A3F\u5EFA\u7ACB\u672C\u5730\u529E\u7406"), v?.state === "owner_ended" && /* @__PURE__ */ React2.createElement("p", { className: "olocal-warn" }, "\u672C\u5730\u529E\u7406owner\u5DF2\u7ED3\u675F\uFF0C\u65E7\u539F\u4EF6\u53EA\u4F5C\u5F52\u6863\uFF1B\u5148\u56DE\u539F\u8BA2\u5355\u53E6\u5EFA\u5177\u540D\u4E8B\u9879\uFF0C\u4E0D\u4ECE\u65E7\u56DE\u6267\u91CD\u5EFA\u4E1A\u52A1\u3002"), v?.state === "denied" && /* @__PURE__ */ React2.createElement("p", { className: "olocal-warn" }, "\u4ECA\u5929\u8BFB\u53D6\u6743\u4E0D\u8DB3\uFF0C\u8BA2\u5355\u3001\u6765\u6E90\u548C\u539F\u56DE\u6267\u906E\u853D\u3002"), source?.state === "pending_original" && /* @__PURE__ */ React2.createElement("p", { className: "olocal-warn" }, "\u539F\u8349\u7A3F\u6295\u9012\u672A\u77E5\uFF0C\u5148\u56DE\u539F\u4E8B\u9879\u6309\u539F\u8EAB\u4EFD\u539F\u952E\u6838\u56DE\uFF1B\u4E0D\u501F\u5386\u53F2\u7A3F\u529E\u7406\u3002")), readable2 && /* @__PURE__ */ React2.createElement(React2.Fragment, null, /* @__PURE__ */ React2.createElement("section", { className: "olocal-card" }, /* @__PURE__ */ React2.createElement("h2", null, "2 \xB7 \u6765\u6E90\u4E0E\u72EC\u7ACB\u5546\u4E1A\u6838\u51C6"), /* @__PURE__ */ React2.createElement("p", null, "\u539F\u8349\u7A3F", v.archive ? "\u7B2C" + v.archive.origin.draftVersion + "\u7248" : "\u5C1A\u672A\u751F\u4EA7\u672C\u5730\u539F\u4EF6", "\uFF1B\u5B8C\u6574\u6765\u6E90", v.archive ? v.archive.counts.lines + "\u884C / " + v.archive.counts.references + "\u5904\u5F15\u7528" : "\u5F85\u751F\u4EA7", "\uFF1B\u767B\u8BB0", v.registry ? "\u5DF2\u5B9E\u9645\u751F\u6210" : "\u5F85\u751F\u6210", "\u3002\u6821\u9A8C", v.reportCurrent ? v.report.record.localResult === "passed" ? "\u672C\u8F6E\u672C\u5730\u901A\u8FC7" : "\u672C\u8F6E\u6709\u9700\u7EA0\u6B63\u9879" : v.order?.state === "confirmed" ? "\u529E\u7406\u65F6\u539F\u4EF6\u4FDD\u7559\uFF0C\u4ECA\u5929\u8D44\u683C\u53E6\u6838" : "\u987B\u91CD\u65B0\u6838\u5F53\u524D\u6765\u6E90", "\u3002"), /* @__PURE__ */ React2.createElement("button", { disabled: busy || !known || v.role !== "author" || v.order?.state === "confirmed", onClick: () => run(() => prepareLocalOrderLifecycle(entry.handle)) }, "\u751F\u4EA7\u539F\u4EF6\u5E76\u6821\u9A8C\u8FD9\u5F20\u7A3F"), v.report?.record.issues.length > 0 && /* @__PURE__ */ React2.createElement("ul", { className: "olocal-warn" }, v.report.record.issues.map((x, i) => /* @__PURE__ */ React2.createElement("li", { key: i }, x))), /* @__PURE__ */ React2.createElement("div", { className: "olocal-grid" }, /* @__PURE__ */ React2.createElement("label", null, "\u672C\u6B21\u8D23\u4EFB\u7406\u7531", /* @__PURE__ */ React2.createElement("input", { "aria-label": "LOCAL\u8BA2\u5355\u8D23\u4EFB\u7406\u7531", disabled: busy, value: reason, onChange: (e) => setReason(e.target.value) })), /* @__PURE__ */ React2.createElement("label", null, "\u72EC\u7ACB\u6838\u51C6\u7ED3\u8BBA", /* @__PURE__ */ React2.createElement("select", { "aria-label": "LOCAL\u8BA2\u5355\u6838\u51C6\u7ED3\u8BBA", disabled: busy, value: outcome, onChange: (e) => setOutcome(e.target.value) }, /* @__PURE__ */ React2.createElement("option", { value: "approved" }, "\u660E\u786E\u6279\u51C6\u672C\u6B21\u672C\u5730\u8303\u56F4"), /* @__PURE__ */ React2.createElement("option", { value: "rejected" }, "\u62D2\u7EDD\uFF0C\u9000\u56DE\u8865\u6B63")))), /* @__PURE__ */ React2.createElement("button", { disabled: busy || !canReview, onClick: () => run(() => recordLocalOrderReview(entry.handle, { outcome, reason })) }, "\u767B\u8BB0\u5F53\u524D\u5E2D\u4F4D\u7684\u6838\u51C6\u539F\u4EF6"), /* @__PURE__ */ React2.createElement("div", { className: "olocal-responsibilities" }, ["commercial", "engineering", "credit", "capacity", "customer"].map((role) => /* @__PURE__ */ React2.createElement("article", { key: role }, /* @__PURE__ */ React2.createElement("strong", null, roleNames[role]), /* @__PURE__ */ React2.createElement("span", null, reviewOK(role) ? "\u672C\u8F6E\u5DF2\u6279\u51C6" : v.reviews[role]?.record.outcome === "approved" ? v.order?.state === "confirmed" ? "\u539F\u529E\u7406\u5DF2\u6279\u51C6\uFF0C\u539F\u4EF6\u4FDD\u7559" : "\u5386\u53F2\u5DF2\u6279\u51C6\uFF0C\u672C\u8F6E\u9700\u91CD\u6838" : v.reviews[role]?.record.outcome === "rejected" ? "\u5DF2\u62D2\u7EDD\uFF0C\u9700\u8865\u6B63" : "\u5C1A\u5F85\u6838\u51C6")))), /* @__PURE__ */ React2.createElement("details", null, /* @__PURE__ */ React2.createElement("summary", null, "\u6838\u5B9E\u9645\u767B\u8BB0\u3001\u5B8C\u6574\u6765\u6E90\u3001\u62A5\u544A\u548C\u8D23\u4EFB\u539F\u4EF6"), /* @__PURE__ */ React2.createElement("pre", { className: "olocal-sources" }, JSON.stringify({ registry: v.registry, schemaRows: v.schemaRows, archive: v.archive, report: v.report, reviews: v.reviews }, null, 2)))), /* @__PURE__ */ React2.createElement("section", { className: "olocal-card" }, /* @__PURE__ */ React2.createElement("h2", null, "3 \xB7 \u7269\u5316\u3001\u5206\u6279\u4E0E\u786E\u8BA4"), /* @__PURE__ */ React2.createElement("div", { className: "olocal-facts" }, /* @__PURE__ */ React2.createElement("div", null, /* @__PURE__ */ React2.createElement("small", null, "\u672C\u5730\u8BA2\u5355\u72B6\u6001"), /* @__PURE__ */ React2.createElement("strong", null, v.pending ? "\u539F\u6295\u9012\u5F85\u6838" : v.order?.state === "confirmed" ? "\u5DF2\u786E\u8BA4" : v.order ? "\u8BA2\u5355\u8349\u7A3F" : "\u5C1A\u672A\u7269\u5316")), /* @__PURE__ */ React2.createElement("div", null, /* @__PURE__ */ React2.createElement("small", null, "\u8BA2\u5355\u7248\u672C"), /* @__PURE__ */ React2.createElement("strong", null, v.order?.version || "\u5C1A\u672A\u4EA7\u751F")), /* @__PURE__ */ React2.createElement("div", null, /* @__PURE__ */ React2.createElement("small", null, "\u5B9E\u9645\u884C / \u5546\u4E1A\u6761\u6B3E"), /* @__PURE__ */ React2.createElement("strong", null, v.order ? v.lines.length + " / " + v.terms.length : "\u672A\u77E5")), /* @__PURE__ */ React2.createElement("div", null, /* @__PURE__ */ React2.createElement("small", null, "\u5B9E\u9645\u627F\u8BFA\u6279\u6B21"), /* @__PURE__ */ React2.createElement("strong", null, v.order ? v.series.length : "\u672A\u77E5"))), /* @__PURE__ */ React2.createElement("label", null, "\u6295\u9012\u573A\u666F", /* @__PURE__ */ React2.createElement("select", { "aria-label": "LOCAL\u8BA2\u5355\u6295\u9012\u573A\u666F", disabled: busy, value: delivery, onChange: (e) => setDelivery(e.target.value) }, /* @__PURE__ */ React2.createElement("option", { value: "received" }, "\u6536\u5230\u672C\u5730\u539F\u7ED3\u679C"), /* @__PURE__ */ React2.createElement("option", { value: "unknown" }, "\u63D0\u4EA4\u540E\u6295\u9012\u672A\u77E5"))), /* @__PURE__ */ React2.createElement("button", { disabled: busy || !canMaterialize, onClick: () => submit("materialize") }, "\u4E00\u6B21\u7269\u5316\u672C\u7A3F\u4E3A\u672C\u5730\u8BA2\u5355"), v.pending && /* @__PURE__ */ React2.createElement("div", { className: "olocal-warn", role: "status" }, /* @__PURE__ */ React2.createElement("p", null, "\u672C\u5730\u4E8B\u52A1\u5DF2\u5B9E\u9645\u63D0\u4EA4\u4E00\u6B21\uFF0C\u7ED3\u679C\u6295\u9012\u672A\u77E5\u3002\u4FDD", commands[v.pending.command], "\u539F\u952E\uFF1A", v.pending.key), /* @__PURE__ */ React2.createElement("button", { disabled: busy, onClick: () => run(() => {
    const r = readLocalOrderResult(entry.handle, v.pending);
    if (r.ok) updateEntry((x) => ({ ...x, selectedRecord: recordKey(r.record.command, r.record.key) }));
    return r;
  }) }, "\u6309\u539F\u8EAB\u4EFD\u539F\u952E\u6838\u672C\u5730\u7ED3\u679C")), known && v.order && /* @__PURE__ */ React2.createElement(React2.Fragment, null, /* @__PURE__ */ React2.createElement("p", null, "\u8BA2\u5355\u4E0E\u884C\u3001\u521D\u59CB\u6761\u6B3E\u548C\u6C38\u4E45\u7269\u5316claim\u5DF2\u540C\u4E8B\u52A1\u751F\u6210\u3002\u6362\u952E\u4E0D\u518D\u5EFA\u7ACB\u7B2C\u4E8C\u5F20\u8BA2\u5355\uFF1B\u5546\u4E1A\u6761\u6B3E\u539F\u4EF7\u4E0E\u4F9D\u636E\u4FDD\u5168\u3002"), /* @__PURE__ */ React2.createElement("label", null, "\u5B9E\u9645\u672C\u5730\u8BA2\u5355\u884C", /* @__PURE__ */ React2.createElement("select", { "aria-label": "LOCAL\u5206\u6279\u5B9E\u9645\u8BA2\u5355\u884C", disabled: busy, value: lineIndex, onChange: (e) => setLineIndex(Number(e.target.value)) }, v.lines.map((l, i) => /* @__PURE__ */ React2.createElement("option", { key: l.id, value: i }, "\u7B2C", i + 1, "\u884C \xB7 ", l.clientLineKey.length > 40 ? l.clientLineKey.slice(0, 38) + "\u2026" : l.clientLineKey)))), line && /* @__PURE__ */ React2.createElement("p", null, "\u539F\u884C\u91CF", line.quantity.value, "\uFF1B\u672C\u5730\u5355\u4F4D\u7CBE\u5EA6", line.quantityPrecision, "\u4F4D\u3002\u6BCF\u884C\u5168\u90E8\u6279\u6B21\u6570\u91CF\u5FC5\u987B\u7B49\u4E8E\u8BE5\u884C\u91CF\uFF0C\u540C\u4EA4\u671F\u4FDD\u72EC\u7ACB\u6279\u6B21\u3002"), /* @__PURE__ */ React2.createElement("button", { disabled: !edit || !line || !validBatchShape, onClick: () => patch((p) => p.batches.push({ clientBatchKey: "", orderLineId: line.id, quantity: { value: "", uomId: line.quantity.uomId }, dueOn: "" })) }, "\u65B0\u589E\u8FD9\u4E00\u884C\u7684\u5206\u6279"), (validBatchShape ? batches : []).map((b, i) => /* @__PURE__ */ React2.createElement("article", { className: "olocal-batch", key: i }, /* @__PURE__ */ React2.createElement("h3", null, "\u5206\u6279", i + 1, " \xB7 \u672C\u5730\u8BA2\u5355\u7B2C", v.lines.findIndex((l) => l.id === b?.orderLineId) + 1, "\u884C"), /* @__PURE__ */ React2.createElement("div", { className: "olocal-grid" }, /* @__PURE__ */ React2.createElement("label", null, "\u72EC\u7ACB\u6279\u6B21\u952E", /* @__PURE__ */ React2.createElement("input", { "aria-label": "LOCAL\u5206\u6279\u952E" + (i + 1), disabled: !edit, value: typeof b?.clientBatchKey === "string" ? b.clientBatchKey : "", onChange: (e) => patch((p) => {
    p.batches[i].clientBatchKey = e.target.value;
  }) })), /* @__PURE__ */ React2.createElement("label", null, "\u6B63\u6570\u91CF", /* @__PURE__ */ React2.createElement("input", { "aria-label": "LOCAL\u5206\u6279\u6570\u91CF" + (i + 1), disabled: !edit, value: typeof b?.quantity?.value === "string" ? b.quantity.value : "", onChange: (e) => patch((p) => {
    p.batches[i].quantity = { value: e.target.value, uomId: v.lines.find((l) => l.id === b.orderLineId)?.quantity.uomId || "" };
  }) })), /* @__PURE__ */ React2.createElement("label", null, "\u672C\u6279\u4EA4\u671F", /* @__PURE__ */ React2.createElement("input", { type: "date", "aria-label": "LOCAL\u5206\u6279\u4EA4\u671F" + (i + 1), disabled: !edit, value: typeof b?.dueOn === "string" ? b.dueOn : "", onInput: (e) => patch((p) => {
    p.batches[i].dueOn = e.target.value;
  }) }))), /* @__PURE__ */ React2.createElement("button", { className: "secondary", disabled: !edit, onClick: () => patch((p) => {
    p.batches.splice(i, 1);
  }) }, "\u79FB\u9664\u6B64\u672A\u63D0\u4EA4\u5206\u6279"))), /* @__PURE__ */ React2.createElement("details", null, /* @__PURE__ */ React2.createElement("summary", null, "\u6838\u5B8C\u6574\u5206\u6279\u539F\u6587"), /* @__PURE__ */ React2.createElement("textarea", { "aria-label": "LOCAL\u5B8C\u6574\u5206\u6279\u539F\u6587", disabled: !edit, value: entry.planText ?? JSON.stringify(v.plan, null, 2), onChange: (e) => {
    const t = e.target.value;
    let plan = null;
    try {
      plan = JSON.parse(t);
    } catch {
    }
    if (updateLocalOrderCommitmentPlan(entry.handle, plan)) {
      updateEntry((x) => ({ ...x, planText: t }));
      redraw();
    }
  } })), v.order.state === "draft" && v.planIssues.length > 0 && /* @__PURE__ */ React2.createElement("ul", { role: "status", className: "olocal-warn" }, v.planIssues.slice(0, 50).map((x, i) => /* @__PURE__ */ React2.createElement("li", { key: i }, x))), /* @__PURE__ */ React2.createElement("label", null, "\u786E\u8BA4\u751F\u6548\u65F6\u70B9\uFF08\u672C\u4E8B\u9879\u4E1A\u52A1\u65E5\u3001+08:00\uFF09", /* @__PURE__ */ React2.createElement("input", { "aria-label": "LOCAL\u8BA2\u5355\u786E\u8BA4\u751F\u6548\u65F6\u70B9", disabled: !edit, value: v.effectiveAt || "", placeholder: "2026-10-28T08:00:00+08:00", onChange: (e) => {
    updateLocalOrderConfirmationTime(entry.handle, e.target.value);
    redraw();
  } })), /* @__PURE__ */ React2.createElement("button", { disabled: busy || !edit || !v.reportCurrent || v.planIssues.length > 0, onClick: () => run(() => prepareLocalOrderCommitmentContext(entry.handle)) }, "\u6838\u5B8C\u6574\u5206\u6279\u548C\u6548\u529B\u65F6\u70B9"), /* @__PURE__ */ React2.createElement("p", null, v.confirmationContextCurrent ? "\u672C\u8F6E\u5B8C\u6574\u5206\u6279\u548C\u6548\u529B\u65F6\u70B9\u539F\u4EF6\u5DF2\u5B9E\u9645\u751F\u6210\uFF0C\u72EC\u7ACB\u8D23\u4EFB\u5E2D\u4F4D\u6309\u540C\u4E00\u8303\u56F4\u6838\u51C6\u3002" : "\u5148\u7531\u7F16\u5236\u5E2D\u4F4D\u6838\u5B8C\u6574\u5206\u6279\u548C\u6548\u529B\u65F6\u70B9\uFF0C\u518D\u4EA4\u72EC\u7ACB\u8D23\u4EFB\u5E2D\u4F4D\uFF1B\u66F4\u6539\u4F1A\u64A4\u4E0B\u65E7\u6838\u51C6\u3002"), /* @__PURE__ */ React2.createElement("p", null, "\u7F16\u597D\u5B8C\u6574\u5206\u6279\u540E\uFF0C\u5206\u522B\u7531\u5DE5\u7A0B\u3001\u4FE1\u7528\u3001\u5BB9\u91CF\u548C\u5BA2\u6237\u8303\u56F4\u5E2D\u4F4D\u6838\u51C6\uFF0C\u518D\u7531\u6267\u884C\u5E2D\u4F4D\u529E\u7406\u3002\u4FEE\u6539\u5206\u6279\u4F1A\u64A4\u4E0B\u8FD9\u4E9B\u672C\u8F6E\u6838\u51C6\uFF0C\u4E0D\u501F\u65E7\u6279\u51C6\u5957\u65B0\u8BA1\u5212\u3002"), /* @__PURE__ */ React2.createElement("button", { disabled: busy || !canConfirm, onClick: () => submit("confirm") }, "\u786E\u8BA4\u672C\u5730\u8BA2\u5355\u5E76\u5EFA\u7ACB\u5168\u90E8\u627F\u8BFA"), v.order.state === "confirmed" && /* @__PURE__ */ React2.createElement("p", { className: "olocal-success", role: "status" }, "\u672C\u5730\u8BA2\u5355\u5DF2\u786E\u8BA4\uFF0C", v.series.length, "\u4E2A\u72EC\u7ACB\u627F\u8BFA\u6279\u6B21\u3001\u5BA2\u6237\u8303\u56F4\u6D88\u8D39\u539F\u6863\u4E0E\u6839\u7248\u672C\u5DF2\u540C\u4E8B\u52A1\u63D0\u4EA4\u3002\u539F\u7ED3\u679C\u53EF\u6309\u539F\u952E\u8BFB\u53D6\u3002"))), /* @__PURE__ */ React2.createElement("section", { className: "olocal-card" }, /* @__PURE__ */ React2.createElement("h2", null, "4 \xB7 \u539F\u8F93\u5165\u3001\u7ED3\u679C\u4E0E\u5386\u53F2"), /* @__PURE__ */ React2.createElement("label", null, "\u5DF2\u6536\u5230\u7684\u539F\u7ED3\u679C", /* @__PURE__ */ React2.createElement("select", { "aria-label": "LOCAL\u8BA2\u5355\u539F\u7ED3\u679C\u5386\u53F2", disabled: busy || !v.records?.length, value: record ? recordKey(record.command, record.key) : "", onChange: (e) => updateEntry((x) => ({ ...x, selectedRecord: e.target.value })) }, v.records?.map((r) => /* @__PURE__ */ React2.createElement("option", { key: recordKey(r.command, r.key), value: recordKey(r.command, r.key) }, commands[r.command], " \xB7 ", r.key)))), record && /* @__PURE__ */ React2.createElement("details", null, /* @__PURE__ */ React2.createElement("summary", null, "\u6838\u672C\u6B21\u5B8C\u6574\u539F\u8F93\u5165\u7ED3\u679C"), /* @__PURE__ */ React2.createElement("pre", { className: "olocal-original" }, JSON.stringify(record, null, 2))), /* @__PURE__ */ React2.createElement("details", null, /* @__PURE__ */ React2.createElement("summary", null, "\u6838\u5B8C\u6574\u672C\u5730\u8BA2\u5355\u3001\u884C\u3001\u6761\u6B3E\u3001claim\u548C\u5BA2\u6237\u6D88\u8D39\u539F\u4EF6"), /* @__PURE__ */ React2.createElement("pre", { className: "olocal-current" }, JSON.stringify({ order: v.order, lines: v.lines, terms: v.terms, claim: v.claim, conversion: v.conversion, approvalBinding: v.approvalBinding, series: v.series, customerArchive: v.customerArchive, documents: v.documents }, null, 2))), /* @__PURE__ */ React2.createElement("p", null, "\u539F\u7ED3\u679C\u4FDD\u6301\u539F\u8C03\u7528\u8005\u4E0E\u539F\u5B57\u8282\uFF1B\u4ECA\u5929\u8BFB\u53D6\u6743\u4E0D\u8DB3\u65F6\u906E\u853D\uFF0C\u6062\u590D\u4E0D\u6388\u4E88\u6267\u884C\u6743\u3002\u672C\u5730\u529E\u7406\u4E0E\u4F01\u4E1A\u6B63\u5F0F\u53D1\u884C\u3001\u5168\u5C40\u51C6\u5165\u53CA\u771F\u5B9E\u751F\u4EA7\u6548\u679C\u5206\u522B\u8BB0\u5F55\u3002"))), error2 && /* @__PURE__ */ React2.createElement("p", { className: "olocal-warn", role: "alert" }, error2));
}
export {
  WorkspaceSessionProvider as P,
  LocalOrderLifecycleWorkspace as U,
  localOrderLifecycle_exports as l,
  orderDraftSessionModel_exports as m
};
