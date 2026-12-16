using System;
using System.Collections.Generic;
using System.Data.SqlClient;
using SGC_API.Models;

namespace SGC_API.Data
{
    public class Log_AuditoriaData
    {
        // 1. REGISTRAR LOG DE AUDITORÍA
        public static bool registrarLogAuditoria(Log_Auditoria oLog)
        {
            ConexionBD objEst = new ConexionBD();
            string idUsuario = oLog.id_usuario.HasValue ? oLog.id_usuario.Value.ToString() : "NULL";
            string idReg = oLog.id_registro_afectado.HasValue ? oLog.id_registro_afectado.Value.ToString() : "NULL";
            string tabla = string.IsNullOrEmpty(oLog.tabla_afectada) ? "NULL" : $"'{oLog.tabla_afectada}'";
            string detalle = string.IsNullOrEmpty(oLog.detalle) ? "NULL" : $"'{oLog.detalle}'";
            string ip = string.IsNullOrEmpty(oLog.ip_origen) ? "NULL" : $"'{oLog.ip_origen}'";

            string sentencia = $"EXECUTE usp_log_auditoria_registrar '{oLog.accion}', {idUsuario}, {tabla}, {idReg}, {detalle}, {ip}";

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

        // 2. ACTUALIZAR LOG DE AUDITORÍA
        public static bool actualizarLogAuditoria(Log_Auditoria oLog)
        {
            ConexionBD objEst = new ConexionBD();
            string idUsuario = oLog.id_usuario.HasValue ? oLog.id_usuario.Value.ToString() : "NULL";
            string idReg = oLog.id_registro_afectado.HasValue ? oLog.id_registro_afectado.Value.ToString() : "NULL";
            string tabla = string.IsNullOrEmpty(oLog.tabla_afectada) ? "NULL" : $"'{oLog.tabla_afectada}'";
            string detalle = string.IsNullOrEmpty(oLog.detalle) ? "NULL" : $"'{oLog.detalle}'";
            string ip = string.IsNullOrEmpty(oLog.ip_origen) ? "NULL" : $"'{oLog.ip_origen}'";

            string sentencia = $"EXECUTE usp_log_auditoria_actualizar {oLog.id_log}, {idUsuario}, '{oLog.accion}', {tabla}, {idReg}, {detalle}, {ip}";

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

        // 3. ELIMINAR LOG DE AUDITORÍA
        public static bool eliminarLogAuditoria(int id)
        {
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_log_auditoria_eliminar {id}";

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

        // 4. LISTAR LOGS DE AUDITORÍA
        public static List<Log_Auditoria> Listar()
        {
            List<Log_Auditoria> oLista = new List<Log_Auditoria>();
            ConexionBD objEst = new ConexionBD();
            string sentencia = "EXECUTE usp_log_auditoria_listar";

            if (objEst.Consultar(sentencia, false))
            {
                SqlDataReader dr = objEst.Reader;
                while (dr.Read())
                {
                    oLista.Add(new Log_Auditoria()
                    {
                        id_log = Convert.ToInt32(dr["id_log"]),
                        id_usuario = dr["id_usuario"] != DBNull.Value ? Convert.ToInt32(dr["id_usuario"]) : (int?)null,
                        accion = dr["accion"].ToString(),
                        tabla_afectada = dr["tabla_afectada"]?.ToString(),
                        id_registro_afectado = dr["id_registro_afectado"] != DBNull.Value ? Convert.ToInt32(dr["id_registro_afectado"]) : (int?)null,
                        ip_origen = dr["ip_origen"]?.ToString(),
                        fecha = Convert.ToDateTime(dr["fecha"])
                    });
                }
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            return oLista;
        }

        // 5. OBTENER LOG POR ID
        public static List<Log_Auditoria> Obtener(int id)
        {
            List<Log_Auditoria> oLista = new List<Log_Auditoria>();
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_log_auditoria_consultar @id_log = {id}";

            if (objEst.Consultar(sentencia, false))
            {
                SqlDataReader dr = objEst.Reader;
                while (dr.Read())
                {
                    oLista.Add(new Log_Auditoria()
                    {
                        id_log = Convert.ToInt32(dr["id_log"]),
                        id_usuario = dr["id_usuario"] != DBNull.Value ? Convert.ToInt32(dr["id_usuario"]) : (int?)null,
                        accion = dr["accion"].ToString(),
                        tabla_afectada = dr["tabla_afectada"]?.ToString(),
                        id_registro_afectado = dr["id_registro_afectado"] != DBNull.Value ? Convert.ToInt32(dr["id_registro_afectado"]) : (int?)null,
                        detalle = dr["detalle"]?.ToString(),
                        ip_origen = dr["ip_origen"]?.ToString(),
                        fecha = Convert.ToDateTime(dr["fecha"])
                    });
                }
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            return oLista;
        }
    }
}