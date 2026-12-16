using System;
using System.Collections.Generic;
using System.Data.SqlClient;
using SGC_API.Models;

namespace SGC_API.Data
{
    public class Entrada_InventarioData
    {
        // 1. REGISTRAR ENTRADA DE INVENTARIO
        public static bool registrarEntradaInventario(Entrada_Inventario oEntrada)
        {
            ConexionBD objEst = new ConexionBD();
            string docUrl = string.IsNullOrEmpty(oEntrada.documento_url) ? "NULL" : $"'{oEntrada.documento_url}'";
            string sentencia = $"EXECUTE usp_entradas_inventario_registrar {oEntrada.id_proveedor}, '{oEntrada.numero_factura}', {oEntrada.id_usuario}, NULL, {docUrl}";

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

        // 2. ACTUALIZAR ENTRADA DE INVENTARIO
        public static bool actualizarEntradaInventario(Entrada_Inventario oEntrada)
        {
            ConexionBD objEst = new ConexionBD();
            string docUrl = string.IsNullOrEmpty(oEntrada.documento_url) ? "NULL" : $"'{oEntrada.documento_url}'";
            string sentencia = $"EXECUTE usp_entradas_inventario_actualizar {oEntrada.id_entrada}, {oEntrada.id_proveedor}, '{oEntrada.numero_factura}', {oEntrada.id_usuario}, NULL, {docUrl}";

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

        // 3. ELIMINAR ENTRADA DE INVENTARIO
        public static bool eliminarEntradaInventario(int id)
        {
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_entradas_inventario_eliminar {id}";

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

        // 4. LISTAR ENTRADAS DE INVENTARIO
        public static List<Entrada_Inventario> Listar()
        {
            List<Entrada_Inventario> oLista = new List<Entrada_Inventario>();
            ConexionBD objEst = new ConexionBD();
            string sentencia = "EXECUTE usp_entradas_inventario_listar";

            if (objEst.Consultar(sentencia, false))
            {
                SqlDataReader dr = objEst.Reader;
                while (dr.Read())
                {
                    oLista.Add(new Entrada_Inventario()
                    {
                        id_entrada = Convert.ToInt32(dr["id_entrada"]),
                        id_proveedor = Convert.ToInt32(dr["id_proveedor"]),
                        numero_factura = dr["numero_factura"].ToString(),
                        id_usuario = Convert.ToInt32(dr["id_usuario"]),
                        fecha = Convert.ToDateTime(dr["fecha"]),
                        documento_url = dr["documento_url"]?.ToString()
                    });
                }
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            return oLista;
        }

        // 5. OBTENER ENTRADA POR ID
        public static List<Entrada_Inventario> Obtener(int id)
        {
            List<Entrada_Inventario> oLista = new List<Entrada_Inventario>();
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_entradas_inventario_consultar @id_entrada = {id}";

            if (objEst.Consultar(sentencia, false))
            {
                SqlDataReader dr = objEst.Reader;
                while (dr.Read())
                {
                    oLista.Add(new Entrada_Inventario()
                    {
                        id_entrada = Convert.ToInt32(dr["id_entrada"]),
                        id_proveedor = Convert.ToInt32(dr["id_proveedor"]),
                        numero_factura = dr["numero_factura"].ToString(),
                        id_usuario = Convert.ToInt32(dr["id_usuario"]),
                        fecha = Convert.ToDateTime(dr["fecha"]),
                        documento_url = dr["documento_url"]?.ToString()
                    });
                }
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            return oLista;
        }
    }
}