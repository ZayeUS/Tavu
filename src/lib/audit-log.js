import { pool } from './db';

/**
 * Creates an audit log entry in the database.
 * @param {object} params - The parameters for the audit log entry.
 * @param {string} params.actorId - The ID of the user performing the action.
 * @param {string} params.actorEmail - The email of the user performing the action.
 * @param {string} params.organizationId - The ID of the organization the action is associated with.
 * @param {string} params.action - A string describing the action (e.g., 'user.invited').
 * @param {object} [params.details={}] - A JSON object with additional details about the action.
 * @param {object} [params.client] - Optional database client to use for the query.
 */
export async function createAuditLog({ actorId, actorEmail, organizationId, action, details = {}, client: providedClient }) {
  const client = providedClient || await pool.connect();
  try {
    await client.query(
      `INSERT INTO audit_logs (actor_id, actor_email, organization_id, action, details)
       VALUES ($1, $2, $3, $4, $5)`,
      [actorId, actorEmail, organizationId, action, JSON.stringify(details)]
    );
  } catch (error)
    {
    console.error('Failed to create audit log:', error);
    // Depending on the application's requirements, you might want to re-throw the error
    // or handle it in a different way. For now, we'll just log it.
  } finally {
    if (!providedClient) {
      // Only release the client if it was created within this function
      client.release();
    }
  }
}
