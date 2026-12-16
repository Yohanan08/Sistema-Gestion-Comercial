using System;
using System.Collections.Generic;
using System.Data.SqlClient;
using SGC_API.Models;

namespace SGC_API.Data
{
    public class Movimiento_InventarioData
    {
        // 1. REGISTRAR MOVIMIENTO DE INVENTARIO
        public static bool registrarMovimientoInventario(Movimiento_Inventario oMov)
        {
            ConexionBD objEst = new ConexionBD();
            string refTipo = string.IsNullOrEmpty(oMov.referencia_tipo) ? "NULL" : $"'{oMov.referencia_tipo}'";
            string refId = oMov.referencia_id.HasValue ? oMov.referencia_id.Value.ToString() : "NULL";

            string sentencia = $"EXECUTE usp_movimientos_inventario_registrar {oMov.id_producto}, '{oMov.tipo}', {oMov.cantidad}, NULL, {refTipo}, {refId}";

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

        // 2. ACTUALIZAR MOVIMIENTO DE INVENTARIO
        public static bool actualizarMovimientoInventario(Movimiento_Inventario oMov)
        {
            ConexionBD objEst = new ConexionBD();
            string refTipo = string.IsNullOrEmpty(oMov.referencia_tipo) ? "NULL" : $"'{oMov.referencia_tipo}'";
            string refId = oMov.referencia_id.HasValue ? oMov.referencia_id.Value.ToString() : "NULL";

            string sentencia = $"EXECUTE usp_movimientos_inventario_actualizar {oMov.id_movimiento}, {oMov.id_producto}, '{oMov.tipo}', {oMov.cantidad}, NULL, {refTipo}, {refId}";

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

        // 3. ELIMINAR MOVIMIENTO DE INVENTARIO
        public static bool eliminarMovimientoInventario(int id)
        {
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_movimientos_inventario_eliminar {id}";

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

        // 4. LISTAR MOVIMIENTOS DE INVENTARIO
        public static List<Movimiento_Inventario> Listar()
        {
            List<Movimiento_Inventario> oLista = new List<Movimiento_Inventario>();
            ConexionBD objEst = new ConexionBD();
            string sentencia = "EXECUTE usp_movimientos_inventario_listar";

            if (objEst.Consultar(sentencia, false))
            {
                SqlDataReader dr = objEst.Reader;
                while (dr.Read())
                {
                    oLista.Add(new Movimiento_Inventario()
                    {
                        id_movimiento = Convert.ToInt32(dr["id_movimiento"]),
                        id_producto = Convert.ToInt32(dr["id_producto"]),
                        tipo = dr["tipo"].ToString(),
                        cantidad = Convert.ToInt32(dr["cantidad"]),
                        fecha = Convert.ToDateTime(dr["fecha"]),
                        referencia_tipo = dr["referencia_tipo"]?.ToString(),
                        referencia_id = dr["referencia_id"] != DBNull.Value ? Convert.ToInt32(dr["referencia_id"]) : (int?)null
                    });
                }
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            return oLista;
        }

        // 5. OBTENER MOVIMIENTO POR ID
        public static List<Movimiento_Inventario> Obtener(int id)
        {
            List<Movimiento_Inventario> oLista = new List<Movimiento_Inventario>();
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_movimientos_inventario_consultar @id_movimiento = {id}";

            if (objEst.Consultar(sentencia, false))
            {
                SqlDataReader dr = objEst.Reader;
                while (dr.Read())
                {
                    oLista.Add(new Movimiento_Inventario()
                    {
                        id_movimiento = Convert.ToInt32(dr["id_movimiento"]),
                        id_producto = Convert.ToInt32(dr["id_producto"]),
                        tipo = dr["tipo"].ToString(),
                        cantidad = Convert.ToInt32(dr["cantidad"]),
                        fecha = Convert.ToDateTime(dr["fecha"]),
                        referencia_tipo = dr["referencia_tipo"]?.ToString(),
                        referencia_id = dr["referencia_id"] != DBNull.Value ? Convert.ToInt32(dr["referencia_id"]) : (int?)null
                    });
                }
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            return oLista;
        }
    }
}