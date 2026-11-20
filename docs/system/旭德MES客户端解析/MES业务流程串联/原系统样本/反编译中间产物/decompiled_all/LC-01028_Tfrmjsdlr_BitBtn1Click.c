
/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void BitBtn1Click(int param_1)

{
  undefined *puVar1;
  char cVar2;
  int *piVar3;
  int *piVar4;
  undefined4 uVar5;
  int iVar6;
  undefined2 extraout_var;
  int *in_FS_OFFSET;
  int iStack_48;
  undefined *puStack_44;
  undefined *puStack_40;
  int iStack_3c;
  undefined *puStack_38;
  undefined *puStack_34;
  undefined1 *puStack_30;
  undefined *puStack_2c;
  undefined **ppuStack_28;
  int iStack_24;
  undefined *puStack_20;
  undefined1 *puStack_1c;
  undefined4 uStack_c;
  int iStack_8;
  
  puStack_1c = &stack0xfffffffc;
  iVar6 = 8;
  do {
    iVar6 = iVar6 + -1;
  } while (iVar6 != 0);
  puStack_20 = &UNK_0077c30b;
  iStack_24 = *in_FS_OFFSET;
  *in_FS_OFFSET = (int)&iStack_24;
  ppuStack_28 = &puStack_20;
  puStack_2c = &UNK_0077c11b;
  iStack_8 = param_1;
  FUN_0051c9b8(*(undefined4 *)(param_1 + 0x34c),1,1);
  ppuStack_28 = (undefined **)&UNK_0077c126;
  FUN_004095b4(puStack_20,&puStack_1c);
  ppuStack_28 = (undefined **)&UNK_0077c12e;
  iVar6 = FUN_00404b4c(puStack_1c);
  if (0 < iVar6) {
    ppuStack_28 = (undefined **)0x0;
    puStack_2c = &UNK_0077c147;
    iVar6 = FUN_0044ab1c(&UNK_0077c328,2,CONCAT22(extraout_var,_UNK_0077c31c));
    if (iVar6 != 6) goto code_r0x0077c2c6;
  }
  ppuStack_28 = (undefined **)&UNK_0077c348;
  puStack_2c = &stack0xfffffff0;
  puStack_30 = &stack0xffffffec;
  puStack_34 = (undefined *)(iStack_8 + 0x40c);
  puStack_38 = (undefined *)(iStack_8 + 0x410);
  iStack_3c = iStack_8 + 0x408;
  puStack_40 = &UNK_0077c190;
  cVar2 = FUN_008e8ef8(*(undefined4 *)PTR_DAT_00a7d738,&uStack_c,iStack_8 + 0x418);
  if (cVar2 != '\0') {
    puStack_40 = &UNK_0077c1a9;
    FUN_00451ab8(*(undefined4 *)(iStack_8 + 0x334),uStack_c);
    puStack_40 = &UNK_0077c1b1;
    func_0x007780e0(iStack_8);
    puStack_40 = &UNK_0077c1bf;
    piVar3 = (int *)FUN_004ee5e0(PTR_PTR_004ed128,1,0);
    puStack_44 = &UNK_0077c278;
    iStack_48 = *in_FS_OFFSET;
    *in_FS_OFFSET = (int)&iStack_48;
    puStack_40 = &stack0xfffffffc;
    FUN_004096bc(*(undefined4 *)(iStack_8 + 0x418),&iStack_3c);
    FUN_00404b98(&puStack_38,"select currencyType from  pubkhxx where khdm=",iStack_3c);
    FUN_00405134(&puStack_34,puStack_38);
    FUN_0093da20(*(undefined4 *)PTR_DAT_00a7df00,puStack_34,1);
    FUN_004efe48(piVar3,&puStack_30);
    iVar6 = (**(code **)(*piVar3 + 0x14c))();
    if (0 < iVar6) {
      piVar4 = (int *)FUN_004bff80(piVar3,"currencyType");
      (**(code **)(*piVar4 + 0x60))(piVar4,&puStack_44);
      FUN_004095b4(puStack_44,&puStack_40);
      piVar4 = *(int **)(iStack_8 + 0x3fc);
      uVar5 = (**(code **)(*(int *)piVar4[0x8f] + 0x54))((int *)piVar4[0x8f],puStack_40);
      (**(code **)(*piVar4 + 0xcc))(piVar4,uVar5);
    }
    *in_FS_OFFSET = (int)&puStack_30;
    puStack_44 = &UNK_0077c29a;
    cVar2 = func_0x0090cd44(*(undefined4 *)PTR_DAT_00a7df00,*(undefined4 *)(iStack_8 + 0x418),
                            &stack0xffffffe8);
    if (cVar2 != '\0') {
      puStack_40 = &UNK_0077c2ab;
      piVar3 = (int *)FUN_004bff80(piVar3,"accPriceTaxFlag");
      puStack_40 = &UNK_0077c2b0;
      iVar6 = (**(code **)(*piVar3 + 0x58))();
      puStack_40 = &UNK_0077c2c6;
      (**(code **)(**(int **)(iStack_8 + 0x400) + 200))(*(int **)(iStack_8 + 0x400),iVar6 == 0);
    }
  }
code_r0x0077c2c6:
  puVar1 = puStack_34;
  *in_FS_OFFSET = iStack_3c;
  puStack_34 = &UNK_0077c312;
  puStack_38 = &UNK_0077c2e0;
  FUN_004048b8(&puStack_44,4,puVar1);
  puStack_38 = &UNK_0077c2e8;
  FUN_00404fb0(&puStack_34);
  puStack_38 = &UNK_0077c2f0;
  FUN_00405b6c(&puStack_30);
  puStack_38 = &UNK_0077c2fd;
  FUN_004048b8(&puStack_20,2);
  puStack_38 = &UNK_0077c30a;
  FUN_004048b8(&stack0xffffffec,3);
  return;
}

