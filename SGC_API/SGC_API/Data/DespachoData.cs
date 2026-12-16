using System;
using System.Collections.Generic;
using System.Data.SqlClient;
using SGC_API.Models;

namespace SGC_API.Data
{
    public class DespachoData
    {
        // 1. REGISTRAR DESPACHO
        public static bool registrarDespacho(Despacho oDespacho)
        {
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_despachos_registrar {oDespacho.id_pedido}, {oDespacho.id_usuario}, '{oDespacho.numero_remision}', NULL, '{oDespacho.observaciones}'";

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

        // 2. ACTUALIZAR DESPACHO
        public static bool actualizarDespacho(Despacho oDespacho)
        {
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_despachos_actualizar {oDespacho.id_despacho}, {oDespacho.id_pedido}, {oDespacho.id_usuario}, '{oDespacho.numero_remision}', NULL, '{oDespacho.observaciones}'";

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

        // 3. ELIMINAR DESPACHO
        public static bool eliminarDespacho(int id)
        {
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_despachos_eliminar {id}";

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

        // 4. LISTAR DESPACHOS
        public static List<Despacho> Listar()
        {
            List<Despacho> oLista = new List<Despacho>();
            ConexionBD objEst = new ConexionBD();
            string sentencia = "EXECUTE usp_despachos_listar";

            if (objEst.Consultar(sentencia, false))
            {
                SqlDataReader dr = objEst.Reader;
                while (dr.Read())
                {
                    oLista.Add(new Despacho()
                    {
                        id_despacho = Convert.ToInt32(dr["id_despacho"]),
                        id_pedido = Convert.ToInt32(dr["id_pedido"]),
                        id_usuario = Convert.ToInt32(dr["id_usuario"]),
                        numero_remision = dr["numero_remision"].ToString(),
                        fecha = Convert.ToDateTime(dr["fecha"])
                    });
                }
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            return oLista;
        }

        // 5. OBTENER DESPACHO POR ID
        public static List<Despacho> Obtener(int id)
        {
            List<Despacho> oLista = new List<Despacho>();
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_despachos_consultar @id_despacho = {id}";

            if (objEst.Consultar(sentencia, false))
            {
                SqlDataReader dr = objEst.Reader;
                while (dr.Read())
                {
                    oLista.Add(new Despacho()
                    {
                        id_despacho = Convert.ToInt32(dr["id_despacho"]),
                        id_pedido = Convert.ToInt32(dr["id_pedido"]),
                        id_usuario = Convert.ToInt32(dr["id_usuario"]),
                        numero_remision = dr["numero_remision"].ToString(),
                        fecha = Convert.ToDateTime(dr["fecha"]),
                        observaciones = dr["observaciones"]?.ToString()
                    });
                }
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            return oLista;
        }
    }
}