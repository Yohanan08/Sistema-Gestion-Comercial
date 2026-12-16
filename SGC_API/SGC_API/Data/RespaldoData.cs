using System;
using System.Collections.Generic;
using System.Data.SqlClient;
using SGC_API.Models;

namespace SGC_API.Data
{
    public class RespaldoData
    {
        // 1. REGISTRAR RESPALDO
        public static bool registrarRespaldo(Respaldo oRespaldo)
        {
            ConexionBD objEst = new ConexionBD();
            string ruta = string.IsNullOrEmpty(oRespaldo.ruta_archivo) ? "NULL" : $"'{oRespaldo.ruta_archivo}'";

            string sentencia = $"EXECUTE usp_respaldos_registrar '{oRespaldo.tipo}', '{oRespaldo.estado}', NULL, {ruta}";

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

        // 2. ACTUALIZAR RESPALDO
        public static bool actualizarRespaldo(Respaldo oRespaldo)
        {
            ConexionBD objEst = new ConexionBD();
            string ruta = string.IsNullOrEmpty(oRespaldo.ruta_archivo) ? "NULL" : $"'{oRespaldo.ruta_archivo}'";

            string sentencia = $"EXECUTE usp_respaldos_actualizar {oRespaldo.id_respaldo}, NULL, '{oRespaldo.tipo}', '{oRespaldo.estado}', {ruta}";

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

        // 3. ELIMINAR RESPALDO
        public static bool eliminarRespaldo(int id)
        {
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_respaldos_eliminar {id}";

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

        // 4. LISTAR RESPALDOS
        public static List<Respaldo> Listar()
        {
            List<Respaldo> oLista = new List<Respaldo>();
            ConexionBD objEst = new ConexionBD();
            string sentencia = "EXECUTE usp_respaldos_listar";

            if (objEst.Consultar(sentencia, false))
            {
                SqlDataReader dr = objEst.Reader;
                while (dr.Read())
                {
                    oLista.Add(new Respaldo()
                    {
                        id_respaldo = Convert.ToInt32(dr["id_respaldo"]),
                        fecha = Convert.ToDateTime(dr["fecha"]),
                        tipo = dr["tipo"].ToString(),
                        estado = dr["estado"].ToString(),
                        ruta_archivo = dr["ruta_archivo"]?.ToString()
                    });
                }
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            return oLista;
        }

        // 5. OBTENER RESPALDO POR ID
        public static List<Respaldo> Obtener(int id)
        {
            List<Respaldo> oLista = new List<Respaldo>();
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_respaldos_consultar @id_respaldo = {id}";

            if (objEst.Consultar(sentencia, false))
            {
                SqlDataReader dr = objEst.Reader;
                while (dr.Read())
                {
                    oLista.Add(new Respaldo()
                    {
                        id_respaldo = Convert.ToInt32(dr["id_respaldo"]),
                        fecha = Convert.ToDateTime(dr["fecha"]),
                        tipo = dr["tipo"].ToString(),
                        estado = dr["estado"].ToString(),
                        ruta_archivo = dr["ruta_archivo"]?.ToString()
                    });
                }
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            return oLista;
        }
    }
}