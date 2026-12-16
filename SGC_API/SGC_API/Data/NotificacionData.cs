using System;
using System.Collections.Generic;
using System.Data.SqlClient;
using SGC_API.Models;

namespace SGC_API.Data
{
    public class NotificacionData
    {
        // 1. REGISTRAR NOTIFICACIÓN
        public static bool registrarNotificacion(Notificacion oNotif)
        {
            ConexionBD objEst = new ConexionBD();
            string idCliente = oNotif.id_cliente.HasValue ? oNotif.id_cliente.Value.ToString() : "NULL";
            string idUsuario = oNotif.id_usuario.HasValue ? oNotif.id_usuario.Value.ToString() : "NULL";
            int enviado = oNotif.enviado ? 1 : 0;

            string sentencia = $"EXECUTE usp_notificaciones_registrar '{oNotif.tipo}', '{oNotif.mensaje}', {idCliente}, {idUsuario}, NULL, {enviado}";

            if (!objEst.EjecutarSentencia(sentencia, false))
            {
                objEst.CerrarConexion(); // libera la conexión con SQL Server
                objEst = null;
                return false;
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            objEst = null;
            return true;
        }

        // 2. ACTUALIZAR NOTIFICACIÓN
        public static bool actualizarNotificacion(Notificacion oNotif)
        {
            ConexionBD objEst = new ConexionBD();
            string idCliente = oNotif.id_cliente.HasValue ? oNotif.id_cliente.Value.ToString() : "NULL";
            string idUsuario = oNotif.id_usuario.HasValue ? oNotif.id_usuario.Value.ToString() : "NULL";
            int enviado = oNotif.enviado ? 1 : 0;

            string sentencia = $"EXECUTE usp_notificaciones_actualizar {oNotif.id_notificacion}, {idCliente}, {idUsuario}, '{oNotif.tipo}', '{oNotif.mensaje}', NULL, {enviado}";

            if (!objEst.EjecutarSentencia(sentencia, false))
            {
                objEst.CerrarConexion(); // libera la conexión con SQL Server
                objEst = null;
                return false;
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            objEst = null;
            return true;
        }

        // 3. ELIMINAR NOTIFICACIÓN
        public static bool eliminarNotificacion(int id)
        {
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_notificaciones_eliminar {id}";

            if (!objEst.EjecutarSentencia(sentencia, false))
            {
                objEst.CerrarConexion(); // libera la conexión con SQL Server
                objEst = null;
                return false;
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            objEst = null;
            return true;
        }

        // 4. LISTAR NOTIFICACIONES
        public static List<Notificacion> Listar()
        {
            List<Notificacion> oLista = new List<Notificacion>();
            ConexionBD objEst = new ConexionBD();
            string sentencia = "EXECUTE usp_notificaciones_listar";

            if (objEst.Consultar(sentencia, false))
            {
                SqlDataReader dr = objEst.Reader;
                while (dr.Read())
                {
                    oLista.Add(new Notificacion()
                    {
                        id_notificacion = Convert.ToInt32(dr["id_notificacion"]),
                        id_cliente = dr["id_cliente"] != DBNull.Value ? Convert.ToInt32(dr["id_cliente"]) : (int?)null,
                        id_usuario = dr["id_usuario"] != DBNull.Value ? Convert.ToInt32(dr["id_usuario"]) : (int?)null,
                        tipo = dr["tipo"].ToString(),
                        fecha = Convert.ToDateTime(dr["fecha"]),
                        enviado = Convert.ToBoolean(dr["enviado"])
                    });
                }
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            return oLista;
        }

        // 5. OBTENER NOTIFICACIÓN POR ID
        public static List<Notificacion> Obtener(int id)
        {
            List<Notificacion> oLista = new List<Notificacion>();
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_notificaciones_consultar @id_notificacion = {id}";

            if (objEst.Consultar(sentencia, false))
            {
                SqlDataReader dr = objEst.Reader;
                while (dr.Read())
                {
                    oLista.Add(new Notificacion()
                    {
                        id_notificacion = Convert.ToInt32(dr["id_notificacion"]),
                        id_cliente = dr["id_cliente"] != DBNull.Value ? Convert.ToInt32(dr["id_cliente"]) : (int?)null,
                        id_usuario = dr["id_usuario"] != DBNull.Value ? Convert.ToInt32(dr["id_usuario"]) : (int?)null,
                        tipo = dr["tipo"].ToString(),
                        mensaje = dr["mensaje"].ToString(),
                        fecha = Convert.ToDateTime(dr["fecha"]),
                        enviado = Convert.ToBoolean(dr["enviado"])
                    });
                }
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            return oLista;
        }
    }
}