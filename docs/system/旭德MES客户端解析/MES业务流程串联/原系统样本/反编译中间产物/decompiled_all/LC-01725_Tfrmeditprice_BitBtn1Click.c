
void BitBtn1Click(int param_1)

{
  char cVar1;
  int *piVar2;
  int iVar3;
  int *in_FS_OFFSET;
  undefined4 *puVar4;
  undefined *puVar5;
  int iStack_24;
  undefined *puStack_20;
  undefined1 *puStack_1c;
  undefined4 uStack_14;
  undefined4 uStack_10;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  puStack_1c = &stack0xfffffffc;
  uStack_8 = 0;
  uStack_c = 0;
  uStack_10 = 0;
  uStack_14 = 0;
  puStack_20 = &UNK_00612ce3;
  iStack_24 = *in_FS_OFFSET;
  *in_FS_OFFSET = (int)&iStack_24;
  puVar5 = &UNK_00612cf8;
  puVar4 = &uStack_10;
  cVar1 = FUN_008e938c(*(undefined4 *)PTR_DAT_00a7d738,&uStack_8,param_1 + 0x3b8,puVar4,&uStack_c);
  if (cVar1 != '\0') {
    FUN_00451ab8(*(undefined4 *)(param_1 + 0x338),uStack_8);
    cVar1 = func_0x0090cd44(*(undefined4 *)PTR_DAT_00a7df00,*(undefined4 *)(param_1 + 0x3b8),
                            &uStack_14);
    if (cVar1 != '\0') {
      piVar2 = (int *)FUN_004bff80(uStack_14,"accPriceTaxFlag");
      iVar3 = (**(code **)(*piVar2 + 0x58))();
      (**(code **)(**(int **)(param_1 + 0x3ac) + 200))(*(int **)(param_1 + 0x3ac),iVar3 == 0);
    }
  }
  *in_FS_OFFSET = (int)puVar4;
  FUN_004048b8(&uStack_10,3,puVar5,&UNK_00612cea);
  return;
}

