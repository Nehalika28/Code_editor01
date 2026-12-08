import * as runtime from "@prisma/client/runtime/index-browser";
export type * from '../models.js';
export type * from './prismaNamespace.js';
export declare const Decimal: typeof runtime.Decimal;
export declare const NullTypes: {
    DbNull: (new (secret: never) => typeof runtime.DbNull);
    JsonNull: (new (secret: never) => typeof runtime.JsonNull);
    AnyNull: (new (secret: never) => typeof runtime.AnyNull);
};
/**
 * Helper for filtering JSON entries that have `null` on the database (empty on the db)
 *
 * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
 */
export declare const DbNull: import("@prisma/client-runtime-utils").DbNullClass;
/**
 * Helper for filtering JSON entries that have JSON `null` values (not empty on the db)
 *
 * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
 */
export declare const JsonNull: import("@prisma/client-runtime-utils").JsonNullClass;
/**
 * Helper for filtering JSON entries that are `Prisma.DbNull` or `Prisma.JsonNull`
 *
 * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
 */
export declare const AnyNull: import("@prisma/client-runtime-utils").AnyNullClass;
export declare const ModelName: {
    readonly User: 'User';
    readonly GoogleAccount: 'GoogleAccount';
    readonly RefreshToken: 'RefreshToken';
    readonly OTP: 'OTP';
    readonly Reset_token: 'Reset_token';
    readonly Websocket: 'Websocket';
};
export type ModelName = (typeof ModelName)[keyof typeof ModelName];
export declare const TransactionIsolationLevel: {
    readonly ReadUncommitted: 'ReadUncommitted';
    readonly ReadCommitted: 'ReadCommitted';
    readonly RepeatableRead: 'RepeatableRead';
    readonly Serializable: 'Serializable';
};
export type TransactionIsolationLevel = (typeof TransactionIsolationLevel)[keyof typeof TransactionIsolationLevel];
export declare const UserScalarFieldEnum: {
    readonly id: 'id';
    readonly email: 'email';
    readonly username: 'username';
    readonly password: 'password';
    readonly color: 'color';
    readonly created_at: 'created_at';
};
export type UserScalarFieldEnum = (typeof UserScalarFieldEnum)[keyof typeof UserScalarFieldEnum];
export declare const GoogleAccountScalarFieldEnum: {
    readonly id: 'id';
    readonly googleId: 'googleId';
    readonly email: 'email';
    readonly userId: 'userId';
    readonly createdAt: 'createdAt';
};
export type GoogleAccountScalarFieldEnum = (typeof GoogleAccountScalarFieldEnum)[keyof typeof GoogleAccountScalarFieldEnum];
export declare const RefreshTokenScalarFieldEnum: {
    readonly id: 'id';
    readonly token: 'token';
    readonly userId: 'userId';
    readonly expiresAt: 'expiresAt';
    readonly createdAt: 'createdAt';
};
export type RefreshTokenScalarFieldEnum = (typeof RefreshTokenScalarFieldEnum)[keyof typeof RefreshTokenScalarFieldEnum];
export declare const OTPScalarFieldEnum: {
    readonly id: 'id';
    readonly otp: 'otp';
    readonly userId: 'userId';
    readonly expiresAt: 'expiresAt';
    readonly createdAt: 'createdAt';
};
export type OTPScalarFieldEnum = (typeof OTPScalarFieldEnum)[keyof typeof OTPScalarFieldEnum];
export declare const Reset_tokenScalarFieldEnum: {
    readonly id: 'id';
    readonly token: 'token';
    readonly userId: 'userId';
    readonly expiresAt: 'expiresAt';
    readonly createdAt: 'createdAt';
};
export type Reset_tokenScalarFieldEnum = (typeof Reset_tokenScalarFieldEnum)[keyof typeof Reset_tokenScalarFieldEnum];
export declare const WebsocketScalarFieldEnum: {
    readonly id: 'id';
    readonly userId: 'userId';
    readonly username: 'username';
    readonly roomid: 'roomid';
};
export type WebsocketScalarFieldEnum = (typeof WebsocketScalarFieldEnum)[keyof typeof WebsocketScalarFieldEnum];
export declare const SortOrder: {
    readonly asc: 'asc';
    readonly desc: 'desc';
};
export type SortOrder = (typeof SortOrder)[keyof typeof SortOrder];
export declare const QueryMode: {
    readonly default: 'default';
    readonly insensitive: 'insensitive';
};
export type QueryMode = (typeof QueryMode)[keyof typeof QueryMode];
export declare const NullsOrder: {
    readonly first: 'first';
    readonly last: 'last';
};
export type NullsOrder = (typeof NullsOrder)[keyof typeof NullsOrder];
//# sourceMappingURL=prismaNamespaceBrowser.d.ts.map